import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth-utils"

export async function GET(request: NextRequest) {
  const session = await requireAuth(["ADMIN", "ACCOUNTANT"])
  if (session instanceof NextResponse) return session

  const { searchParams } = new URL(request.url)
  const supplierId = searchParams.get("supplierId")
  const startDate = searchParams.get("startDate")
  const endDate = searchParams.get("endDate")

  try {
    const where: any = {}

    if (supplierId) where.supplierId = supplierId
    if (startDate || endDate) {
      where.paidAt = {}
      if (startDate) where.paidAt.gte = new Date(startDate)
      if (endDate) where.paidAt.lte = new Date(endDate)
    }

    const payments = await prisma.supplierPayment.findMany({
      where,
      include: {
        supplier: {
          select: { name: true },
        },
      },
      orderBy: { paidAt: "desc" },
    })

    return NextResponse.json(payments)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch supplier payments" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const session = await requireAuth(["ADMIN", "ACCOUNTANT"])
  if (session instanceof NextResponse) return session

  try {
    const data = await request.json()

    const payment = await prisma.supplierPayment.create({
      data: {
        supplierId: data.supplierId,
        amount: Number.parseFloat(data.amount),
        method: data.method,
        note: data.note || null,
      },
      include: {
        supplier: {
          select: { name: true },
        },
      },
    })

    return NextResponse.json(payment, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Failed to create supplier payment" }, { status: 500 })
  }
}

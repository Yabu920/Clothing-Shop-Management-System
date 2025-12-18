import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth-utils"

export async function GET(request: NextRequest) {
  const session = await requireAuth()
  if (session instanceof NextResponse) return session

  const { searchParams } = new URL(request.url)
  const resolved = searchParams.get("resolved")
  const limit = Number.parseInt(searchParams.get("limit") || "50")

  try {
    const where: any = {}

    if (resolved !== null) {
      where.resolved = resolved === "true"
    }

    const alerts = await prisma.alert.findMany({
      where,
      include: {
        product: {
          select: {
            name: true,
            sku: true,
            stock: true,
            lowStockLimit: true,
          },
        },
      },
      take: limit,
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json(alerts)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch alerts" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const session = await requireAuth(["ADMIN"])
  if (session instanceof NextResponse) return session

  try {
    const data = await request.json()

    const alert = await prisma.alert.create({
      data: {
        productId: data.productId,
        message: data.message,
      },
      include: {
        product: {
          select: {
            name: true,
            sku: true,
            stock: true,
            lowStockLimit: true,
          },
        },
      },
    })

    return NextResponse.json(alert, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Failed to create alert" }, { status: 500 })
  }
}

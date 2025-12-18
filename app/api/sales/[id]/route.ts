import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth-utils"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await requireAuth()
  if (session instanceof NextResponse) return session

  try {
    const where: any = { id: params.id }

    // Role-based filtering
    if (session.user.role === "CASHIER") {
      where.userId = session.user.id
    }

    const sale = await prisma.sale.findUnique({
      where,
      include: {
        user: {
          select: { name: true, email: true },
        },
        items: {
          include: {
            product: true,
          },
        },
      },
    })

    if (!sale) {
      return NextResponse.json({ error: "Sale not found" }, { status: 404 })
    }

    return NextResponse.json(sale)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch sale" }, { status: 500 })
  }
}

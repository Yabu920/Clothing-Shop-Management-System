import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth-utils"

export async function GET() {
  const session = await requireAuth(["ADMIN", "CASHIER"])
  if (session instanceof NextResponse) return session

  try {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    // Get today's sales
    const todaySales = await prisma.sale.findMany({
      where: {
        createdAt: {
          gte: today,
          lt: tomorrow,
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 10,
      include: {
        items: true,
      },
    })

    const todayRevenue = todaySales.reduce((sum, sale) => sum + sale.total, 0)

    // Get low stock products
    const lowStockProducts = await prisma.product.count({
      where: {
        stock: {
          lte: prisma.product.fields.lowStockLimit,
        },
      },
    })

    // Format recent sales
    const recentSales = todaySales.map((sale) => ({
      id: sale.id,
      total: sale.total,
      createdAt: sale.createdAt.toISOString(),
      itemCount: sale.items.reduce((sum, item) => sum + item.quantity, 0),
    }))

    return NextResponse.json({
      todaySales: todaySales.length,
      todayRevenue,
      lowStockProducts,
      recentSales,
    })
  } catch (error) {
    console.error("Cashier dashboard error:", error)
    return NextResponse.json({ error: "Failed to fetch dashboard data" }, { status: 500 })
  }
}

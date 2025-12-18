import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth-utils"

export async function GET() {
  const session = await requireAuth(["ADMIN"])
  if (session instanceof NextResponse) return session

  try {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    // Get total products and low stock count
    const [totalProducts, lowStockProducts] = await Promise.all([
      prisma.product.count(),
      prisma.product.count({
        where: {
          stock: {
            lte: prisma.product.fields.lowStockLimit,
          },
        },
      }),
    ])

    // Get total users
    const totalUsers = await prisma.user.count()

    // Get today's sales
    const todaySales = await prisma.sale.findMany({
      where: {
        createdAt: {
          gte: today,
          lt: tomorrow,
        },
      },
    })

    const todayRevenue = todaySales.reduce((sum, sale) => sum + sale.total, 0)

    // Get pending alerts
    const pendingAlerts = await prisma.alert.count({
      where: {
        resolved: false,
      },
    })

    return NextResponse.json({
      totalProducts,
      lowStockProducts,
      totalUsers,
      todaySales: todaySales.length,
      todayRevenue,
      pendingAlerts,
    })
  } catch (error) {
    console.error("Admin dashboard error:", error)
    return NextResponse.json({ error: "Failed to fetch dashboard data" }, { status: 500 })
  }
}

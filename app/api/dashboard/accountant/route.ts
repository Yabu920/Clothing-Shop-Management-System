import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth-utils"

export async function GET() {
  const session = await requireAuth(["ADMIN", "ACCOUNTANT"])
  if (session instanceof NextResponse) return session

  try {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
    const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59)

    // Get today's revenue
    const todaySales = await prisma.sale.findMany({
      where: {
        createdAt: {
          gte: today,
          lt: tomorrow,
        },
      },
    })
    const todayRevenue = todaySales.reduce((sum, sale) => sum + sale.total, 0)

    // Get monthly revenue
    const monthlySales = await prisma.sale.findMany({
      where: {
        createdAt: {
          gte: startOfMonth,
          lte: endOfMonth,
        },
      },
    })
    const monthlyRevenue = monthlySales.reduce((sum, sale) => sum + sale.total, 0)

    // Get monthly expenses
    const monthlyExpenseRecords = await prisma.expense.findMany({
      where: {
        createdAt: {
          gte: startOfMonth,
          lte: endOfMonth,
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 10,
    })
    const monthlyExpenses = monthlyExpenseRecords.reduce((sum, expense) => sum + expense.amount, 0)

    // Calculate net profit and margin
    const netProfit = monthlyRevenue - monthlyExpenses
    const profitMargin = monthlyRevenue > 0 ? (netProfit / monthlyRevenue) * 100 : 0

    // Format recent expenses
    const recentExpenses = monthlyExpenseRecords.slice(0, 5).map((expense) => ({
      id: expense.id,
      amount: expense.amount,
      category: expense.category,
      description: expense.description,
      createdAt: expense.createdAt.toISOString(),
    }))

    return NextResponse.json({
      todayRevenue,
      monthlyRevenue,
      monthlyExpenses,
      netProfit,
      profitMargin,
      recentExpenses,
    })
  } catch (error) {
    console.error("Accountant dashboard error:", error)
    return NextResponse.json({ error: "Failed to fetch dashboard data" }, { status: 500 })
  }
}

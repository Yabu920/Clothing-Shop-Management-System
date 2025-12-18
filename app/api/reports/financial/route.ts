import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth-utils"
import { startOfMonth, endOfMonth, subMonths, format } from "date-fns"

export async function GET(request: NextRequest) {
  const session = await requireAuth(["ADMIN", "ACCOUNTANT"])
  if (session instanceof NextResponse) return session

  const { searchParams } = new URL(request.url)
  const period = searchParams.get("period") || "current_month"
  const startDate = searchParams.get("startDate")
  const endDate = searchParams.get("endDate")

  try {
    let dateRange: { start: Date; end: Date }

    if (startDate && endDate) {
      dateRange = {
        start: new Date(startDate),
        end: new Date(endDate),
      }
    } else {
      const now = new Date()
      switch (period) {
        case "current_month":
          dateRange = {
            start: startOfMonth(now),
            end: endOfMonth(now),
          }
          break
        case "last_month":
          const lastMonth = subMonths(now, 1)
          dateRange = {
            start: startOfMonth(lastMonth),
            end: endOfMonth(lastMonth),
          }
          break
        case "last_3_months":
          dateRange = {
            start: startOfMonth(subMonths(now, 2)),
            end: endOfMonth(now),
          }
          break
        default:
          dateRange = {
            start: startOfMonth(now),
            end: endOfMonth(now),
          }
      }
    }

    // Get sales data
    const sales = await prisma.sale.findMany({
      where: {
        createdAt: {
          gte: dateRange.start,
          lte: dateRange.end,
        },
      },
      include: {
        items: {
          include: {
            product: {
              select: { purchasePrice: true },
            },
          },
        },
      },
    })

    // Get expenses data
    const expenses = await prisma.expense.findMany({
      where: {
        createdAt: {
          gte: dateRange.start,
          lte: dateRange.end,
        },
      },
    })

    // Get supplier payments
    const supplierPayments = await prisma.supplierPayment.findMany({
      where: {
        paidAt: {
          gte: dateRange.start,
          lte: dateRange.end,
        },
      },
    })

    // Calculate metrics
    const totalRevenue = sales.reduce((sum, sale) => sum + sale.total, 0)
    const totalDiscounts = sales.reduce((sum, sale) => sum + sale.discount, 0)
    const totalTax = sales.reduce((sum, sale) => sum + sale.tax, 0)

    // Calculate COGS (Cost of Goods Sold)
    const totalCOGS = sales.reduce((sum, sale) => {
      return (
        sum +
        sale.items.reduce((itemSum, item) => {
          return itemSum + item.product.purchasePrice * item.quantity
        }, 0)
      )
    }, 0)

    const grossProfit = totalRevenue - totalCOGS
    const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0)
    const totalSupplierPayments = supplierPayments.reduce((sum, payment) => sum + payment.amount, 0)
    const netProfit = grossProfit - totalExpenses

    // Expense breakdown
    const expensesByCategory = expenses.reduce(
      (acc, expense) => {
        acc[expense.category] = (acc[expense.category] || 0) + expense.amount
        return acc
      },
      {} as Record<string, number>,
    )

    // Sales by payment method
    const salesByPayment = sales.reduce(
      (acc, sale) => {
        acc[sale.payment] = (acc[sale.payment] || 0) + sale.total
        return acc
      },
      {} as Record<string, number>,
    )

    // Daily sales trend
    const dailySales = sales.reduce(
      (acc, sale) => {
        const date = format(new Date(sale.createdAt), "yyyy-MM-dd")
        acc[date] = (acc[date] || 0) + sale.total
        return acc
      },
      {} as Record<string, number>,
    )

    const report = {
      period: {
        start: dateRange.start,
        end: dateRange.end,
        label: period,
      },
      summary: {
        totalRevenue,
        totalDiscounts,
        totalTax,
        totalCOGS,
        grossProfit,
        grossProfitMargin: totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : 0,
        totalExpenses,
        totalSupplierPayments,
        netProfit,
        netProfitMargin: totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0,
      },
      breakdown: {
        expensesByCategory,
        salesByPayment,
        dailySales,
      },
      transactions: {
        salesCount: sales.length,
        expensesCount: expenses.length,
        supplierPaymentsCount: supplierPayments.length,
      },
    }

    return NextResponse.json(report)
  } catch (error) {
    console.error("Financial report error:", error)
    return NextResponse.json({ error: "Failed to generate financial report" }, { status: 500 })
  }
}

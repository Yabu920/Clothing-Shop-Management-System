"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { DollarSign, TrendingUp, TrendingDown, BarChart3, FileText, Calculator, PieChart } from "lucide-react"
import Link from "next/link"

interface AccountantStats {
  todayRevenue: number
  monthlyRevenue: number
  monthlyExpenses: number
  netProfit: number
  profitMargin: number
  recentExpenses: Array<{
    id: string
    amount: number
    category: string
    description: string
    createdAt: string
  }>
}

export function AccountantDashboard() {
  const [stats, setStats] = useState<AccountantStats>({
    todayRevenue: 0,
    monthlyRevenue: 0,
    monthlyExpenses: 0,
    netProfit: 0,
    profitMargin: 0,
    recentExpenses: [],
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardStats()
  }, [])

  const fetchDashboardStats = async () => {
    try {
      const response = await fetch("/api/dashboard/accountant")
      const data = await response.json()
      setStats(data)
    } catch (error) {
      console.error("Failed to fetch dashboard stats:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Accountant Dashboard</h1>
          <p className="text-muted-foreground">Financial overview and expense management</p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link href="/finance?tab=reports">
              <FileText className="w-4 h-4 mr-2" />
              Generate Report
            </Link>
          </Button>
          <Button asChild>
            <Link href="/finance">
              <BarChart3 className="w-4 h-4 mr-2" />
              Finance Dashboard
            </Link>
          </Button>
        </div>
      </div>

      {/* Financial Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-l-4 border-l-green-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${loading ? "..." : stats.monthlyRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Today: ${stats.todayRevenue.toFixed(2)}</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Expenses</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${loading ? "..." : stats.monthlyExpenses.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Operating costs</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-primary">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Profit</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${loading ? "..." : stats.netProfit.toFixed(2)}</div>
            <Badge variant={stats.netProfit >= 0 ? "default" : "destructive"} className="mt-2">
              {stats.netProfit >= 0 ? "Profit" : "Loss"}
            </Badge>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Profit Margin</CardTitle>
            <Calculator className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? "..." : stats.profitMargin.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Financial Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Financial Management
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button asChild className="w-full">
              <Link href="/finance">
                <BarChart3 className="w-4 h-4 mr-2" />
                View Full Finance Dashboard
              </Link>
            </Button>
            <Button asChild className="w-full bg-transparent" variant="outline">
              <Link href="/finance?tab=expenses">
                <TrendingDown className="w-4 h-4 mr-2" />
                Manage Expenses
              </Link>
            </Button>
            <Button asChild className="w-full bg-transparent" variant="outline">
              <Link href="/finance?tab=reports">
                <FileText className="w-4 h-4 mr-2" />
                Generate P&L Report
              </Link>
            </Button>
            <Button asChild className="w-full bg-transparent" variant="outline">
              <Link href="/finance?tab=analytics">
                <PieChart className="w-4 h-4 mr-2" />
                View Analytics
              </Link>
            </Button>
          </CardContent>
        </Card>

        {/* Recent Expenses */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingDown className="w-5 h-5" />
              Recent Expenses
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-muted-foreground">Loading recent expenses...</p>
            ) : stats.recentExpenses.length === 0 ? (
              <p className="text-muted-foreground">No recent expenses</p>
            ) : (
              <div className="space-y-3">
                {stats.recentExpenses.slice(0, 5).map((expense) => (
                  <div key={expense.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{expense.description}</p>
                      <p className="text-sm text-muted-foreground">
                        {expense.category} • {new Date(expense.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-red-600">-${expense.amount.toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

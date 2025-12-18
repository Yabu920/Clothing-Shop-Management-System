"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ShoppingCart, Package, DollarSign, AlertTriangle, Clock, TrendingUp } from "lucide-react"
import Link from "next/link"
import { AlertWidget } from "@/components/alerts/alert-widget"

interface CashierStats {
  todaySales: number
  todayRevenue: number
  lowStockProducts: number
  recentSales: Array<{
    id: string
    total: number
    createdAt: string
    itemCount: number
  }>
}

export function CashierDashboard() {
  const [stats, setStats] = useState<CashierStats>({
    todaySales: 0,
    todayRevenue: 0,
    lowStockProducts: 0,
    recentSales: [],
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardStats()
  }, [])

  const fetchDashboardStats = async () => {
    try {
      const response = await fetch("/api/dashboard/cashier")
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
          <h1 className="text-3xl font-bold text-foreground">Cashier Dashboard</h1>
          <p className="text-muted-foreground">Process sales and manage transactions</p>
        </div>
        <Button asChild size="lg">
          <Link href="/pos">
            <ShoppingCart className="w-5 h-5 mr-2" />
            Open POS System
          </Link>
        </Button>
      </div>

      {/* Alert Banner */}
      <AlertWidget />

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-l-4 border-l-green-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Sales</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? "..." : stats.todaySales}</div>
            <p className="text-xs text-muted-foreground">${stats.todayRevenue.toFixed(2)} revenue</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-primary">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${loading ? "..." : stats.todayRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">From {stats.todaySales} transactions</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? "..." : stats.lowStockProducts}</div>
            <p className="text-xs text-muted-foreground">Need attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button asChild className="w-full" size="lg">
              <Link href="/pos">
                <ShoppingCart className="w-4 h-4 mr-2" />
                Start New Sale
              </Link>
            </Button>
            <Button asChild className="w-full bg-transparent" variant="outline">
              <Link href="/inventory">
                <Package className="w-4 h-4 mr-2" />
                Check Inventory
              </Link>
            </Button>
            <Button asChild className="w-full bg-transparent" variant="outline">
              <Link href="/inventory?lowStock=true">
                <AlertTriangle className="w-4 h-4 mr-2" />
                View Low Stock Items
              </Link>
            </Button>
          </CardContent>
        </Card>

        {/* Recent Sales */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Recent Sales
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-muted-foreground">Loading recent sales...</p>
            ) : stats.recentSales.length === 0 ? (
              <p className="text-muted-foreground">No sales today yet</p>
            ) : (
              <div className="space-y-3">
                {stats.recentSales.slice(0, 5).map((sale) => (
                  <div key={sale.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">${sale.total.toFixed(2)}</p>
                      <p className="text-sm text-muted-foreground">
                        {sale.itemCount} items • {new Date(sale.createdAt).toLocaleTimeString()}
                      </p>
                    </div>
                    <Badge variant="outline">Completed</Badge>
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

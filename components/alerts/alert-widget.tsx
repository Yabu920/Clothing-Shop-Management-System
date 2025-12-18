"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { AlertTriangle, Bell, BellOff } from "lucide-react"
import { format } from "date-fns"

interface AlertItem {
  id: string
  message: string
  createdAt: string
  resolved: boolean
  product: {
    name: string
    sku: string
    stock: number
    lowStockLimit: number
  }
}

export function AlertWidget() {
  const [alerts, setAlerts] = useState<AlertItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAlerts()
    // Poll for new alerts every minute
    const interval = setInterval(fetchAlerts, 60000)
    return () => clearInterval(interval)
  }, [])

  const fetchAlerts = async () => {
    try {
      const response = await fetch("/api/alerts?resolved=false&limit=5")
      const data = await response.json()
      setAlerts(data)
    } catch (error) {
      console.error("Failed to fetch alerts:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Bell className="w-4 h-4" />
            Alerts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Loading...</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center gap-2">
          {alerts.length > 0 ? (
            <Bell className="w-4 h-4 text-orange-600" />
          ) : (
            <BellOff className="w-4 h-4 text-green-600" />
          )}
          Alerts
          {alerts.length > 0 && (
            <Badge variant="destructive" className="ml-auto">
              {alerts.length}
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {alerts.length === 0 ? (
          <p className="text-sm text-muted-foreground">No active alerts</p>
        ) : (
          alerts.map((alert) => (
            <div key={alert.id} className="flex items-start gap-2 p-2 bg-orange-50 dark:bg-orange-950 rounded-lg">
              <AlertTriangle className="w-4 h-4 text-orange-600 mt-0.5 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium truncate">{alert.product.name}</p>
                <p className="text-xs text-muted-foreground">
                  Stock: {alert.product.stock} • {format(new Date(alert.createdAt), "MMM dd")}
                </p>
              </div>
            </div>
          ))
        )}
        {alerts.length > 0 && (
          <Button variant="outline" size="sm" className="w-full text-xs bg-transparent" asChild>
            <a href="/alerts">View All Alerts</a>
          </Button>
        )}
      </CardContent>
    </Card>
  )
}

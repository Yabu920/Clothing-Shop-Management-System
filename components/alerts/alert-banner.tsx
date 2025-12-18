"use client"

import { useState, useEffect } from "react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, X, Eye, EyeOff } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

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

export function AlertBanner() {
  const { toast } = useToast()
  const [alerts, setAlerts] = useState<AlertItem[]>([])
  const [loading, setLoading] = useState(true)
  const [showResolved, setShowResolved] = useState(false)

  useEffect(() => {
    fetchAlerts()
    // Set up polling for new alerts every 30 seconds
    const interval = setInterval(fetchAlerts, 30000)
    return () => clearInterval(interval)
  }, [showResolved])

  const fetchAlerts = async () => {
    try {
      const response = await fetch(`/api/alerts?resolved=${showResolved}`)
      const data = await response.json()
      setAlerts(data)
    } catch (error) {
      console.error("Failed to fetch alerts:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleResolveAlert = async (alertId: string) => {
    try {
      const response = await fetch(`/api/alerts/${alertId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ resolved: true }),
      })

      if (!response.ok) throw new Error("Failed to resolve alert")

      toast({
        title: "Success",
        description: "Alert resolved successfully",
      })

      fetchAlerts()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    }
  }

  const handleDeleteAlert = async (alertId: string) => {
    try {
      const response = await fetch(`/api/alerts/${alertId}`, {
        method: "DELETE",
      })

      if (!response.ok) throw new Error("Failed to delete alert")

      toast({
        title: "Success",
        description: "Alert deleted successfully",
      })

      fetchAlerts()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    }
  }

  const unresolvedAlerts = alerts.filter((alert) => !alert.resolved)
  const resolvedAlerts = alerts.filter((alert) => alert.resolved)

  if (loading) return null

  return (
    <div className="space-y-2">
      {/* Toggle for showing resolved alerts */}
      {resolvedAlerts.length > 0 && (
        <div className="flex justify-end">
          <Button variant="ghost" size="sm" onClick={() => setShowResolved(!showResolved)} className="text-xs">
            {showResolved ? <EyeOff className="w-3 h-3 mr-1" /> : <Eye className="w-3 h-3 mr-1" />}
            {showResolved ? "Hide" : "Show"} Resolved ({resolvedAlerts.length})
          </Button>
        </div>
      )}

      {/* Unresolved Alerts */}
      {unresolvedAlerts.map((alert) => (
        <Alert key={alert.id} variant="destructive" className="border-orange-200 bg-orange-50 dark:bg-orange-950">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <Badge variant="outline" className="text-xs">
                  {alert.product.sku}
                </Badge>
                <span className="font-medium">{alert.product.name}</span>
                <Badge variant="secondary" className="text-xs">
                  Stock: {alert.product.stock}
                </Badge>
              </div>
              <p className="text-sm">{alert.message}</p>
            </div>
            <div className="flex items-center gap-2 ml-4">
              <Button size="sm" variant="outline" onClick={() => handleResolveAlert(alert.id)}>
                Resolve
              </Button>
              <Button size="sm" variant="ghost" onClick={() => handleDeleteAlert(alert.id)}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      ))}

      {/* Resolved Alerts (if showing) */}
      {showResolved &&
        resolvedAlerts.map((alert) => (
          <Alert key={alert.id} className="border-green-200 bg-green-50 dark:bg-green-950">
            <AlertTriangle className="h-4 w-4 text-green-600" />
            <AlertDescription className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant="outline" className="text-xs">
                    {alert.product.sku}
                  </Badge>
                  <span className="font-medium">{alert.product.name}</span>
                  <Badge variant="default" className="text-xs bg-green-600">
                    Resolved
                  </Badge>
                </div>
                <p className="text-sm text-green-700 dark:text-green-300">{alert.message}</p>
              </div>
              <Button size="sm" variant="ghost" onClick={() => handleDeleteAlert(alert.id)}>
                <X className="w-4 h-4" />
              </Button>
            </AlertDescription>
          </Alert>
        ))}

      {/* No alerts message */}
      {unresolvedAlerts.length === 0 && !showResolved && (
        <Alert className="border-green-200 bg-green-50 dark:bg-green-950">
          <AlertTriangle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-700 dark:text-green-300">
            All good! No active alerts at the moment.
          </AlertDescription>
        </Alert>
      )}
    </div>
  )
}

"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { RefreshCw, MessageSquare, CheckCircle, Trash2 } from "lucide-react"
import { format } from "date-fns"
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

export function AlertManagement() {
  const { toast } = useToast()
  const [alerts, setAlerts] = useState<AlertItem[]>([])
  const [loading, setLoading] = useState(true)
  const [checkingStock, setCheckingStock] = useState(false)
  const [testingSMS, setTestingSMS] = useState(false)
  const [testPhone, setTestPhone] = useState("")

  useEffect(() => {
    fetchAlerts()
  }, [])

  const fetchAlerts = async () => {
    try {
      const response = await fetch("/api/alerts?limit=100")
      const data = await response.json()
      setAlerts(data)
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load alerts",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleCheckStock = async () => {
    setCheckingStock(true)
    try {
      const response = await fetch("/api/alerts/check-stock", {
        method: "POST",
      })

      const data = await response.json()

      if (!response.ok) throw new Error(data.error)

      toast({
        title: "Stock Check Complete",
        description: data.message,
      })

      fetchAlerts()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    } finally {
      setCheckingStock(false)
    }
  }

  const handleTestSMS = async () => {
    if (!testPhone.trim()) {
      toast({
        title: "Error",
        description: "Please enter a phone number",
        variant: "destructive",
      })
      return
    }

    setTestingSMS(true)
    try {
      const response = await fetch("/api/alerts/test-sms", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ phoneNumber: testPhone }),
      })

      const data = await response.json()

      if (!response.ok) throw new Error(data.error)

      toast({
        title: "Success",
        description: "Test SMS sent successfully",
      })
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    } finally {
      setTestingSMS(false)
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
    if (!confirm("Are you sure you want to delete this alert?")) return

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

  const unresolvedCount = alerts.filter((alert) => !alert.resolved).length
  const resolvedCount = alerts.filter((alert) => alert.resolved).length

  return (
    <div className="space-y-6">
      {/* Alert Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <RefreshCw className="w-5 h-5" />
              Stock Level Check
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Manually check all products for low stock levels and create alerts.
            </p>
            <Button onClick={handleCheckStock} disabled={checkingStock} className="w-full">
              {checkingStock ? "Checking..." : "Check Stock Levels"}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              Test SMS Integration
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="testPhone">Phone Number</Label>
              <Input
                id="testPhone"
                type="tel"
                placeholder="+1234567890"
                value={testPhone}
                onChange={(e) => setTestPhone(e.target.value)}
              />
            </div>
            <Button onClick={handleTestSMS} disabled={testingSMS} className="w-full">
              {testingSMS ? "Sending..." : "Send Test SMS"}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Alert Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-orange-600">{unresolvedCount}</div>
            <p className="text-sm text-muted-foreground">Active Alerts</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-green-600">{resolvedCount}</div>
            <p className="text-sm text-muted-foreground">Resolved Alerts</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{alerts.length}</div>
            <p className="text-sm text-muted-foreground">Total Alerts</p>
          </CardContent>
        </Card>
      </div>

      {/* Alerts Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Alerts</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Status</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Message</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8">
                      Loading alerts...
                    </TableCell>
                  </TableRow>
                ) : alerts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8">
                      No alerts found
                    </TableCell>
                  </TableRow>
                ) : (
                  alerts.map((alert) => (
                    <TableRow key={alert.id}>
                      <TableCell>
                        {alert.resolved ? (
                          <Badge variant="default" className="bg-green-600">
                            Resolved
                          </Badge>
                        ) : (
                          <Badge variant="destructive">Active</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{alert.product.name}</div>
                          <div className="text-sm text-muted-foreground">
                            {alert.product.sku} • Stock: {alert.product.stock}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="max-w-xs">
                        <p className="truncate">{alert.message}</p>
                      </TableCell>
                      <TableCell>{format(new Date(alert.createdAt), "MMM dd, yyyy h:mm a")}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {!alert.resolved && (
                            <Button variant="ghost" size="sm" onClick={() => handleResolveAlert(alert.id)}>
                              <CheckCircle className="w-4 h-4" />
                            </Button>
                          )}
                          <Button variant="ghost" size="sm" onClick={() => handleDeleteAlert(alert.id)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

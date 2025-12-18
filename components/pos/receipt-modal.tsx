"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { Printer } from "lucide-react"
import { format } from "date-fns"

interface Sale {
  id: string
  total: number
  discount: number
  tax: number
  payment: string
  createdAt: string
  user: {
    name: string
  }
  items: Array<{
    quantity: number
    price: number
    subtotal: number
    product: {
      name: string
      sku: string
    }
  }>
}

interface ReceiptModalProps {
  isOpen: boolean
  onClose: () => void
  saleId: string | null
  onNewSale: () => void
}

export function ReceiptModal({ isOpen, onClose, saleId, onNewSale }: ReceiptModalProps) {
  const [sale, setSale] = useState<Sale | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (saleId && isOpen) {
      fetchSale()
    }
  }, [saleId, isOpen])

  const fetchSale = async () => {
    if (!saleId) return

    setLoading(true)
    try {
      const response = await fetch(`/api/sales/${saleId}`)
      const data = await response.json()
      setSale(data)
    } catch (error) {
      console.error("Failed to fetch sale:", error)
    } finally {
      setLoading(false)
    }
  }

  const handlePrint = () => {
    window.print()
  }

  const handleNewSale = () => {
    onNewSale()
    onClose()
  }

  if (!sale && !loading) return null

  const subtotal = sale ? sale.total + sale.discount - sale.tax : 0

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Receipt</DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="text-center py-8">Loading receipt...</div>
        ) : sale ? (
          <div className="space-y-4">
            {/* Receipt Content */}
            <Card className="print:shadow-none">
              <CardHeader className="text-center pb-3">
                <CardTitle className="text-lg">StyleHub Clothing Store</CardTitle>
                <p className="text-sm text-muted-foreground">123 Main Street, Downtown</p>
                <p className="text-sm text-muted-foreground">Phone: +1-555-STYLE-1</p>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-center text-sm">
                  <p>Receipt #{sale.id.slice(-8).toUpperCase()}</p>
                  <p>{format(new Date(sale.createdAt), "MMM dd, yyyy 'at' h:mm a")}</p>
                  <p>Cashier: {sale.user.name}</p>
                </div>

                <Separator />

                {/* Items */}
                <div className="space-y-2">
                  {sale.items.map((item, index) => (
                    <div key={index} className="text-sm">
                      <div className="flex justify-between">
                        <span className="font-medium">{item.product.name}</span>
                        <span>${item.subtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-muted-foreground">
                        <span>
                          {item.product.sku} • Qty: {item.quantity} × ${item.price.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <Separator />

                {/* Totals */}
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  {sale.discount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount:</span>
                      <span>-${sale.discount.toFixed(2)}</span>
                    </div>
                  )}
                  {sale.tax > 0 && (
                    <div className="flex justify-between">
                      <span>Tax:</span>
                      <span>${sale.tax.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-base">
                    <span>Total:</span>
                    <span>${sale.total.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Payment Method:</span>
                    <span>{sale.payment.replace("_", " ")}</span>
                  </div>
                </div>

                <Separator />

                <div className="text-center text-xs text-muted-foreground">
                  <p>Thank you for your purchase!</p>
                  <p>Return policy: 30 days with receipt</p>
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex gap-2 print:hidden">
              <Button variant="outline" onClick={handlePrint} className="flex-1 bg-transparent">
                <Printer className="w-4 h-4 mr-2" />
                Print
              </Button>
              <Button onClick={handleNewSale} className="flex-1">
                New Sale
              </Button>
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { CreditCard, Banknote, Smartphone, Building } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface CartItem {
  id: string
  sku: string
  name: string
  size: string
  color: string
  price: number
  quantity: number
  stock: number
}

interface PaymentModalProps {
  isOpen: boolean
  onClose: () => void
  items: CartItem[]
  subtotal: number
  discount: number
  tax: number
  total: number
  onPaymentComplete: (saleId: string) => void
}

const paymentMethods = [
  { value: "CASH", label: "Cash", icon: Banknote },
  { value: "CARD", label: "Card", icon: CreditCard },
  { value: "WALLET", label: "Digital Wallet", icon: Smartphone },
  { value: "BANK_TRANSFER", label: "Bank Transfer", icon: Building },
]

export function PaymentModal({
  isOpen,
  onClose,
  items,
  subtotal,
  discount,
  tax,
  total,
  onPaymentComplete,
}: PaymentModalProps) {
  const { toast } = useToast()
  const [paymentMethod, setPaymentMethod] = useState<string>("")
  const [amountReceived, setAmountReceived] = useState<number>(total)
  const [processing, setProcessing] = useState(false)

  const change = paymentMethod === "CASH" ? Math.max(0, amountReceived - total) : 0

  const handlePayment = async () => {
    if (!paymentMethod) {
      toast({
        title: "Error",
        description: "Please select a payment method",
        variant: "destructive",
      })
      return
    }

    if (paymentMethod === "CASH" && amountReceived < total) {
      toast({
        title: "Error",
        description: "Amount received is less than total",
        variant: "destructive",
      })
      return
    }

    setProcessing(true)

    try {
      const saleData = {
        items: items.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
        })),
        payment: paymentMethod,
        discount,
        tax,
      }

      const response = await fetch("/api/sales", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(saleData),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Failed to process payment")
      }

      const sale = await response.json()

      toast({
        title: "Success",
        description: "Payment processed successfully",
      })

      onPaymentComplete(sale.id)
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    } finally {
      setProcessing(false)
    }
  }

  const resetForm = () => {
    setPaymentMethod("")
    setAmountReceived(total)
  }

  const handleClose = () => {
    resetForm()
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Process Payment</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Order Summary */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Subtotal:</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-sm text-green-600">
                  <span>Discount:</span>
                  <span>-${discount.toFixed(2)}</span>
                </div>
              )}
              {tax > 0 && (
                <div className="flex justify-between text-sm">
                  <span>Tax:</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
              )}
              <Separator />
              <div className="flex justify-between font-bold">
                <span>Total:</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </CardContent>
          </Card>

          {/* Payment Method */}
          <div className="space-y-2">
            <Label>Payment Method</Label>
            <Select value={paymentMethod} onValueChange={setPaymentMethod}>
              <SelectTrigger>
                <SelectValue placeholder="Select payment method" />
              </SelectTrigger>
              <SelectContent>
                {paymentMethods.map((method) => {
                  const Icon = method.icon
                  return (
                    <SelectItem key={method.value} value={method.value}>
                      <div className="flex items-center gap-2">
                        <Icon className="w-4 h-4" />
                        {method.label}
                      </div>
                    </SelectItem>
                  )
                })}
              </SelectContent>
            </Select>
          </div>

          {/* Cash Payment Details */}
          {paymentMethod === "CASH" && (
            <div className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="amountReceived">Amount Received</Label>
                <Input
                  id="amountReceived"
                  type="number"
                  value={amountReceived}
                  onChange={(e) => setAmountReceived(Number.parseFloat(e.target.value) || 0)}
                  min={total}
                  step="0.01"
                  className="text-lg font-medium"
                />
              </div>
              {change > 0 && (
                <div className="p-3 bg-muted rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">Change:</span>
                    <span className="text-lg font-bold text-primary">${change.toFixed(2)}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2 pt-4">
            <Button variant="outline" onClick={handleClose} className="flex-1 bg-transparent">
              Cancel
            </Button>
            <Button onClick={handlePayment} disabled={processing || !paymentMethod} className="flex-1">
              {processing ? "Processing..." : "Complete Payment"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

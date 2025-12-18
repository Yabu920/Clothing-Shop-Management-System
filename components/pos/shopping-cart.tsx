"use client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Minus, Plus, Trash2, CarIcon as CartIcon } from "lucide-react"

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

interface ShoppingCartProps {
  items: CartItem[]
  onUpdateQuantity: (id: string, quantity: number) => void
  onRemoveItem: (id: string) => void
  onClearCart: () => void
  discount: number
  onDiscountChange: (discount: number) => void
  tax: number
  onTaxChange: (tax: number) => void
}

export function ShoppingCartComponent({
  items,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  discount,
  onDiscountChange,
  tax,
  onTaxChange,
}: ShoppingCartProps) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const total = subtotal - discount + tax

  const handleQuantityChange = (id: string, newQuantity: number) => {
    const item = items.find((i) => i.id === id)
    if (!item) return

    if (newQuantity <= 0) {
      onRemoveItem(id)
    } else if (newQuantity <= item.stock) {
      onUpdateQuantity(id, newQuantity)
    }
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2">
          <CartIcon className="w-5 h-5" />
          Shopping Cart ({items.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col">
        {items.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-muted-foreground">
            <div className="text-center">
              <CartIcon className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Cart is empty</p>
              <p className="text-sm">Search and add products to start a sale</p>
            </div>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-3 overflow-y-auto">
              {items.map((item) => (
                <div key={item.id} className="border rounded-lg p-3">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h4 className="font-medium text-sm">{item.name}</h4>
                      <p className="text-xs text-muted-foreground">
                        {item.sku} • {item.size} • {item.color}
                      </p>
                      <p className="text-sm font-medium">${item.price}</p>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => onRemoveItem(item.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                      >
                        <Minus className="w-3 h-3" />
                      </Button>
                      <Input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => handleQuantityChange(item.id, Number.parseInt(e.target.value) || 1)}
                        className="w-16 text-center"
                        min="1"
                        max={item.stock}
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                        disabled={item.quantity >= item.stock}
                      >
                        <Plus className="w-3 h-3" />
                      </Button>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">${(item.price * item.quantity).toFixed(2)}</p>
                      {item.quantity >= item.stock && (
                        <Badge variant="secondary" className="text-xs">
                          Max stock
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-3">
              <Separator />

              {/* Discount */}
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Discount ($)</label>
                <Input
                  type="number"
                  value={discount}
                  onChange={(e) => onDiscountChange(Number.parseFloat(e.target.value) || 0)}
                  className="w-24 text-right"
                  min="0"
                  max={subtotal}
                  step="0.01"
                />
              </div>

              {/* Tax */}
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Tax ($)</label>
                <Input
                  type="number"
                  value={tax}
                  onChange={(e) => onTaxChange(Number.parseFloat(e.target.value) || 0)}
                  className="w-24 text-right"
                  min="0"
                  step="0.01"
                />
              </div>

              <Separator />

              {/* Totals */}
              <div className="space-y-2">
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
                <div className="flex justify-between text-lg font-bold">
                  <span>Total:</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>

              <Button variant="outline" onClick={onClearCart} className="w-full bg-transparent">
                Clear Cart
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}

export { ShoppingCartComponent as ShoppingCart }

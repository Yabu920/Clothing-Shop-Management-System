"use client"

import { useState } from "react"
import { ProductSearch } from "@/components/pos/product-search"
import { ShoppingCart } from "@/components/pos/shopping-cart"
import { PaymentModal } from "@/components/pos/payment-modal"
import { ReceiptModal } from "@/components/pos/receipt-modal"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CreditCard } from "lucide-react"

interface Product {
  id: string
  sku: string
  name: string
  category: string
  size: string
  color: string
  stock: number
  sellingPrice: number
  lowStockLimit: number
}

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

export default function POSPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [discount, setDiscount] = useState(0)
  const [tax, setTax] = useState(0)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [showReceiptModal, setShowReceiptModal] = useState(false)
  const [completedSaleId, setCompletedSaleId] = useState<string | null>(null)

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const total = subtotal - discount + tax

  const handleProductSelect = (product: Product) => {
    const existingItem = cartItems.find((item) => item.id === product.id)

    if (existingItem) {
      if (existingItem.quantity < product.stock) {
        setCartItems((items) =>
          items.map((item) => (item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)),
        )
      }
    } else {
      const newItem: CartItem = {
        id: product.id,
        sku: product.sku,
        name: product.name,
        size: product.size,
        color: product.color,
        price: product.sellingPrice,
        quantity: 1,
        stock: product.stock,
      }
      setCartItems((items) => [...items, newItem])
    }
  }

  const handleUpdateQuantity = (id: string, quantity: number) => {
    setCartItems((items) => items.map((item) => (item.id === id ? { ...item, quantity } : item)))
  }

  const handleRemoveItem = (id: string) => {
    setCartItems((items) => items.filter((item) => item.id !== id))
  }

  const handleClearCart = () => {
    setCartItems([])
    setDiscount(0)
    setTax(0)
  }

  const handlePaymentComplete = (saleId: string) => {
    setCompletedSaleId(saleId)
    setShowPaymentModal(false)
    setShowReceiptModal(true)
  }

  const handleNewSale = () => {
    handleClearCart()
    setCompletedSaleId(null)
  }

  const canCheckout = cartItems.length > 0 && total > 0

  return (
    <div className="container mx-auto py-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground">Point of Sale</h1>
        <p className="text-muted-foreground">Process sales transactions and manage customer orders</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
        {/* Left Column - Product Search & Info */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Product Search</CardTitle>
            </CardHeader>
            <CardContent>
              <ProductSearch onProductSelect={handleProductSelect} />
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="text-2xl font-bold">{cartItems.length}</div>
                <p className="text-sm text-muted-foreground">Items in Cart</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-2xl font-bold">${subtotal.toFixed(2)}</div>
                <p className="text-sm text-muted-foreground">Subtotal</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-2xl font-bold text-primary">${total.toFixed(2)}</div>
                <p className="text-sm text-muted-foreground">Total</p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Right Column - Shopping Cart */}
        <div className="space-y-4">
          <ShoppingCart
            items={cartItems}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveItem}
            onClearCart={handleClearCart}
            discount={discount}
            onDiscountChange={setDiscount}
            tax={tax}
            onTaxChange={setTax}
          />

          <Button
            onClick={() => setShowPaymentModal(true)}
            disabled={!canCheckout}
            className="w-full h-12 text-lg"
            size="lg"
          >
            <CreditCard className="w-5 h-5 mr-2" />
            Checkout - ${total.toFixed(2)}
          </Button>
        </div>
      </div>

      {/* Payment Modal */}
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        items={cartItems}
        subtotal={subtotal}
        discount={discount}
        tax={tax}
        total={total}
        onPaymentComplete={handlePaymentComplete}
      />

      {/* Receipt Modal */}
      <ReceiptModal
        isOpen={showReceiptModal}
        onClose={() => setShowReceiptModal(false)}
        saleId={completedSaleId}
        onNewSale={handleNewSale}
      />
    </div>
  )
}

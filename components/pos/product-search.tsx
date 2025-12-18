"use client"

import { useState, useEffect, useCallback } from "react"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Search, Package } from "lucide-react"
import { debounce } from "lodash"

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

interface ProductSearchProps {
  onProductSelect: (product: Product) => void
}

export function ProductSearch({ onProductSelect }: ProductSearchProps) {
  const [search, setSearch] = useState("")
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(false)
  const [showResults, setShowResults] = useState(false)

  const debouncedSearch = useCallback(
    debounce(async (searchTerm: string) => {
      if (!searchTerm.trim()) {
        setProducts([])
        setShowResults(false)
        return
      }

      setLoading(true)
      try {
        const response = await fetch(`/api/products?search=${encodeURIComponent(searchTerm)}&limit=10`)
        const data = await response.json()
        setProducts(data.products || [])
        setShowResults(true)
      } catch (error) {
        console.error("Search error:", error)
        setProducts([])
      } finally {
        setLoading(false)
      }
    }, 300),
    [],
  )

  useEffect(() => {
    debouncedSearch(search)
  }, [search, debouncedSearch])

  const handleProductClick = (product: Product) => {
    onProductSelect(product)
    setSearch("")
    setShowResults(false)
  }

  const getStockStatus = (stock: number, lowStockLimit: number) => {
    if (stock === 0) return { label: "Out of Stock", variant: "destructive" as const }
    if (stock <= lowStockLimit) return { label: "Low Stock", variant: "secondary" as const }
    return { label: "In Stock", variant: "default" as const }
  }

  return (
    <div className="relative">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
        <Input
          placeholder="Search products by name, SKU, or scan barcode..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 text-lg h-12"
          autoFocus
        />
      </div>

      {showResults && (
        <Card className="absolute top-full left-0 right-0 z-50 mt-1 max-h-96 overflow-y-auto">
          <CardContent className="p-0">
            {loading ? (
              <div className="p-4 text-center text-muted-foreground">Searching...</div>
            ) : products.length === 0 ? (
              <div className="p-4 text-center text-muted-foreground">No products found</div>
            ) : (
              <div className="divide-y">
                {products.map((product) => {
                  const stockStatus = getStockStatus(product.stock, product.lowStockLimit)
                  const isOutOfStock = product.stock === 0

                  return (
                    <div
                      key={product.id}
                      className={`p-4 hover:bg-muted cursor-pointer transition-colors ${
                        isOutOfStock ? "opacity-50" : ""
                      }`}
                      onClick={() => !isOutOfStock && handleProductClick(product)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Package className="w-8 h-8 text-muted-foreground" />
                          <div>
                            <div className="font-medium">{product.name}</div>
                            <div className="text-sm text-muted-foreground">
                              {product.sku} • {product.size} • {product.color}
                            </div>
                            <div className="text-sm text-muted-foreground">{product.category}</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-lg">${product.sellingPrice}</div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">Stock: {product.stock}</span>
                            <Badge variant={stockStatus.variant} className="text-xs">
                              {stockStatus.label}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

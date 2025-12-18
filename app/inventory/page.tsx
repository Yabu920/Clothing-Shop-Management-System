import { ProductsTable } from "@/components/inventory/products-table"

export default function InventoryPage() {
  return (
    <div className="container mx-auto py-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground">Inventory Management</h1>
        <p className="text-muted-foreground">Manage your products, stock levels, and suppliers</p>
      </div>

      <ProductsTable />
    </div>
  )
}

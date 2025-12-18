import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FinancialDashboard } from "@/components/finance/financial-dashboard"
import { ExpensesTable } from "@/components/finance/expenses-table"

export default function FinancePage() {
  return (
    <div className="container mx-auto py-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground">Finance Management</h1>
        <p className="text-muted-foreground">Track expenses, analyze profitability, and manage financial operations</p>
      </div>

      <Tabs defaultValue="dashboard" className="space-y-6">
        <TabsList>
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="expenses">Expenses</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard">
          <FinancialDashboard />
        </TabsContent>

        <TabsContent value="expenses">
          <ExpensesTable />
        </TabsContent>
      </Tabs>
    </div>
  )
}

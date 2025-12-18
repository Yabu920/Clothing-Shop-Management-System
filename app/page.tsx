
// app/page.tsx
import { redirect } from "next/navigation"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { AdminDashboard } from "@/components/dashboards/admin-dashboard"
import { CashierDashboard } from "@/components/dashboards/cashier-dashboard"
import { AccountantDashboard } from "@/components/dashboards/accountant-dashboard"

export default async function HomePage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect("/auth/signin")
  }

  const { role } = session.user

  return (
    <div className="min-h-screen bg-background">
      {role === "ADMIN" && <AdminDashboard />}
      {role === "CASHIER" && <CashierDashboard />}
      {role === "ACCOUNTANT" && <AccountantDashboard />}
    </div>
  )
}

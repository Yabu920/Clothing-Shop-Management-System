import { AlertManagement } from "@/components/alerts/alert-management"

export default function AlertsPage() {
  return (
    <div className="container mx-auto py-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground">Alert Management</h1>
        <p className="text-muted-foreground">Monitor low stock alerts and manage SMS notifications</p>
      </div>

      <AlertManagement />
    </div>
  )
}

"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { X, Plus } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface Settings {
  id: string
  shopName: string
  shopAddress?: string
  shopPhone?: string
  currency: string
  globalLowStockLimit: number
  enableSmsAlerts: boolean
  adminPhoneNumber?: string
  allowDiscounts: boolean
  taxRate: number
  paymentMethods: string[]
  expenseCategories: string[]
  defaultTheme: string
  language: string
}

const availablePaymentMethods = [
  { value: "CASH", label: "Cash" },
  { value: "CARD", label: "Card" },
  { value: "WALLET", label: "Digital Wallet" },
  { value: "BANK_TRANSFER", label: "Bank Transfer" },
]

const currencies = ["USD", "EUR", "GBP", "CAD", "AUD"]
const themes = ["light", "dark", "system"]
const languages = ["en", "es", "fr", "de"]

export function SettingsForm() {
  const { toast } = useToast()
  const [settings, setSettings] = useState<Settings | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [newExpenseCategory, setNewExpenseCategory] = useState("")

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    try {
      const response = await fetch("/api/settings")
      const data = await response.json()
      setSettings(data)
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load settings",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    if (!settings) return

    setSaving(true)
    try {
      const response = await fetch("/api/settings", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(settings),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Failed to save settings")
      }

      toast({
        title: "Success",
        description: "Settings saved successfully",
      })
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  const handleChange = (field: keyof Settings, value: any) => {
    if (!settings) return
    setSettings((prev) => ({ ...prev!, [field]: value }))
  }

  const togglePaymentMethod = (method: string) => {
    if (!settings) return
    const methods = settings.paymentMethods.includes(method)
      ? settings.paymentMethods.filter((m) => m !== method)
      : [...settings.paymentMethods, method]
    handleChange("paymentMethods", methods)
  }

  const addExpenseCategory = () => {
    if (!settings || !newExpenseCategory.trim()) return
    if (settings.expenseCategories.includes(newExpenseCategory.trim())) {
      toast({
        title: "Error",
        description: "Category already exists",
        variant: "destructive",
      })
      return
    }
    handleChange("expenseCategories", [...settings.expenseCategories, newExpenseCategory.trim()])
    setNewExpenseCategory("")
  }

  const removeExpenseCategory = (category: string) => {
    if (!settings) return
    handleChange(
      "expenseCategories",
      settings.expenseCategories.filter((c) => c !== category),
    )
  }

  if (loading) {
    return <div className="text-center py-8">Loading settings...</div>
  }

  if (!settings) {
    return <div className="text-center py-8">Failed to load settings</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">System Settings</h2>
          <p className="text-muted-foreground">Configure your store settings and preferences</p>
        </div>
        <Button onClick={handleSave} disabled={saving}>
          {saving ? "Saving..." : "Save Settings"}
        </Button>
      </div>

      <Tabs defaultValue="general" className="space-y-6">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="sales">Sales & POS</TabsTrigger>
          <TabsTrigger value="alerts">Alerts & SMS</TabsTrigger>
          <TabsTrigger value="finance">Finance</TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle>Store Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="shopName">Store Name</Label>
                  <Input
                    id="shopName"
                    value={settings.shopName}
                    onChange={(e) => handleChange("shopName", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="shopPhone">Store Phone</Label>
                  <Input
                    id="shopPhone"
                    value={settings.shopPhone || ""}
                    onChange={(e) => handleChange("shopPhone", e.target.value)}
                    placeholder="+1234567890"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="shopAddress">Store Address</Label>
                <Textarea
                  id="shopAddress"
                  value={settings.shopAddress || ""}
                  onChange={(e) => handleChange("shopAddress", e.target.value)}
                  placeholder="123 Main Street, City, State 12345"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="currency">Currency</Label>
                  <Select value={settings.currency} onValueChange={(value) => handleChange("currency", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {currencies.map((currency) => (
                        <SelectItem key={currency} value={currency}>
                          {currency}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="theme">Default Theme</Label>
                  <Select value={settings.defaultTheme} onValueChange={(value) => handleChange("defaultTheme", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {themes.map((theme) => (
                        <SelectItem key={theme} value={theme}>
                          {theme.charAt(0).toUpperCase() + theme.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="language">Language</Label>
                  <Select value={settings.language} onValueChange={(value) => handleChange("language", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {languages.map((lang) => (
                        <SelectItem key={lang} value={lang}>
                          {lang.toUpperCase()}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sales">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Payment Methods</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {availablePaymentMethods.map((method) => (
                    <div key={method.value} className="flex items-center justify-between">
                      <Label htmlFor={method.value}>{method.label}</Label>
                      <Switch
                        id={method.value}
                        checked={settings.paymentMethods.includes(method.value)}
                        onCheckedChange={() => togglePaymentMethod(method.value)}
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Sales Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="allowDiscounts">Allow Discounts</Label>
                    <p className="text-sm text-muted-foreground">Enable discount functionality in POS</p>
                  </div>
                  <Switch
                    id="allowDiscounts"
                    checked={settings.allowDiscounts}
                    onCheckedChange={(checked) => handleChange("allowDiscounts", checked)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="taxRate">Tax Rate (%)</Label>
                  <Input
                    id="taxRate"
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    value={settings.taxRate * 100}
                    onChange={(e) => handleChange("taxRate", Number.parseFloat(e.target.value) / 100 || 0)}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="alerts">
          <Card>
            <CardHeader>
              <CardTitle>Alert Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="globalLowStockLimit">Global Low Stock Limit</Label>
                <Input
                  id="globalLowStockLimit"
                  type="number"
                  min="1"
                  value={settings.globalLowStockLimit}
                  onChange={(e) => handleChange("globalLowStockLimit", Number.parseInt(e.target.value) || 5)}
                />
                <p className="text-sm text-muted-foreground">
                  Default threshold for low stock alerts (can be overridden per product)
                </p>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="enableSmsAlerts">SMS Alerts</Label>
                  <p className="text-sm text-muted-foreground">Send SMS notifications for low stock alerts</p>
                </div>
                <Switch
                  id="enableSmsAlerts"
                  checked={settings.enableSmsAlerts}
                  onCheckedChange={(checked) => handleChange("enableSmsAlerts", checked)}
                />
              </div>

              {settings.enableSmsAlerts && (
                <div className="space-y-2">
                  <Label htmlFor="adminPhoneNumber">Admin Phone Number</Label>
                  <Input
                    id="adminPhoneNumber"
                    type="tel"
                    value={settings.adminPhoneNumber || ""}
                    onChange={(e) => handleChange("adminPhoneNumber", e.target.value)}
                    placeholder="+1234567890"
                  />
                  <p className="text-sm text-muted-foreground">Phone number to receive SMS alerts</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="finance">
          <Card>
            <CardHeader>
              <CardTitle>Expense Categories</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  value={newExpenseCategory}
                  onChange={(e) => setNewExpenseCategory(e.target.value)}
                  placeholder="Add new category..."
                  onKeyPress={(e) => e.key === "Enter" && addExpenseCategory()}
                />
                <Button onClick={addExpenseCategory} size="sm">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>

              <div className="flex flex-wrap gap-2">
                {settings.expenseCategories.map((category) => (
                  <Badge key={category} variant="outline" className="flex items-center gap-1">
                    {category}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-auto p-0 hover:bg-transparent"
                      onClick={() => removeExpenseCategory(category)}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

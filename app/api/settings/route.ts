import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth-utils"

export async function GET() {
  const session = await requireAuth()
  if (session instanceof NextResponse) return session

  try {
    let settings = await prisma.setting.findFirst()

    // Create default settings if none exist
    if (!settings) {
      settings = await prisma.setting.create({
        data: {
          shopName: "StyleHub Clothing Store",
          currency: "USD",
          globalLowStockLimit: 5,
          enableSmsAlerts: true,
          allowDiscounts: true,
          taxRate: 0.08,
          paymentMethods: ["CASH", "CARD", "WALLET", "BANK_TRANSFER"],
          expenseCategories: ["Rent", "Salary", "Utilities", "Marketing", "Inventory", "Maintenance", "Insurance"],
          defaultTheme: "light",
          language: "en",
        },
      })
    }

    return NextResponse.json(settings)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  const session = await requireAuth(["ADMIN"])
  if (session instanceof NextResponse) return session

  try {
    const data = await request.json()

    // Get existing settings or create new ones
    let settings = await prisma.setting.findFirst()

    if (settings) {
      settings = await prisma.setting.update({
        where: { id: settings.id },
        data: {
          shopName: data.shopName,
          shopAddress: data.shopAddress || null,
          shopPhone: data.shopPhone || null,
          currency: data.currency,
          globalLowStockLimit: Number.parseInt(data.globalLowStockLimit),
          enableSmsAlerts: data.enableSmsAlerts,
          adminPhoneNumber: data.adminPhoneNumber || null,
          allowDiscounts: data.allowDiscounts,
          taxRate: Number.parseFloat(data.taxRate),
          paymentMethods: data.paymentMethods,
          expenseCategories: data.expenseCategories,
          defaultTheme: data.defaultTheme,
          language: data.language,
        },
      })
    } else {
      settings = await prisma.setting.create({
        data: {
          shopName: data.shopName,
          shopAddress: data.shopAddress || null,
          shopPhone: data.shopPhone || null,
          currency: data.currency,
          globalLowStockLimit: Number.parseInt(data.globalLowStockLimit),
          enableSmsAlerts: data.enableSmsAlerts,
          adminPhoneNumber: data.adminPhoneNumber || null,
          allowDiscounts: data.allowDiscounts,
          taxRate: Number.parseFloat(data.taxRate),
          paymentMethods: data.paymentMethods,
          expenseCategories: data.expenseCategories,
          defaultTheme: data.defaultTheme,
          language: data.language,
        },
      })
    }

    return NextResponse.json(settings)
  } catch (error) {
    console.error("Settings update error:", error)
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 })
  }
}

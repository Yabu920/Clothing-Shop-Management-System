import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth-utils"
import { sendLowStockAlert } from "@/lib/sms-service"

export async function POST() {
  const session = await requireAuth(["ADMIN"])
  if (session instanceof NextResponse) return session

  try {
    // Get system settings
    const settings = await prisma.setting.findFirst()

    if (!settings) {
      return NextResponse.json({ error: "System settings not found" }, { status: 400 })
    }

    // Find products with low stock that don't have unresolved alerts
    const lowStockProducts = await prisma.product.findMany({
      where: {
        stock: {
          lte: prisma.$queryRaw`CASE WHEN low_stock_limit > 0 THEN low_stock_limit ELSE ${settings.globalLowStockLimit} END`,
        },
        alerts: {
          none: {
            resolved: false,
          },
        },
      },
    })

    const createdAlerts = []
    let smsCount = 0

    for (const product of lowStockProducts) {
      // Create alert
      const alert = await prisma.alert.create({
        data: {
          productId: product.id,
          message: `Low stock alert: ${product.name} (${product.sku}) has only ${product.stock} items remaining`,
        },
      })

      createdAlerts.push(alert)

      // Send SMS if enabled and admin phone is configured
      if (settings.enableSmsAlerts && settings.adminPhoneNumber) {
        const smsSuccess = await sendLowStockAlert(
          settings.adminPhoneNumber,
          product.name,
          product.sku,
          product.stock,
          settings.shopName,
        )

        if (smsSuccess) {
          smsCount++
        }
      }
    }

    return NextResponse.json({
      message: `Created ${createdAlerts.length} alerts, sent ${smsCount} SMS notifications`,
      alerts: createdAlerts.length,
      sms: smsCount,
    })
  } catch (error) {
    console.error("Stock check error:", error)
    return NextResponse.json({ error: "Failed to check stock levels" }, { status: 500 })
  }
}

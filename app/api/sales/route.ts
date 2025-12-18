import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth-utils"

export async function GET(request: NextRequest) {
  const session = await requireAuth()
  if (session instanceof NextResponse) return session

  const { searchParams } = new URL(request.url)
  const page = Number.parseInt(searchParams.get("page") || "1")
  const limit = Number.parseInt(searchParams.get("limit") || "10")
  const startDate = searchParams.get("startDate")
  const endDate = searchParams.get("endDate")

  try {
    const where: any = {}

    // Role-based filtering
    if (session.user.role === "CASHIER") {
      where.userId = session.user.id
    }

    // Date filtering
    if (startDate || endDate) {
      where.createdAt = {}
      if (startDate) where.createdAt.gte = new Date(startDate)
      if (endDate) where.createdAt.lte = new Date(endDate)
    }

    const [sales, total] = await Promise.all([
      prisma.sale.findMany({
        where,
        include: {
          user: {
            select: { name: true, email: true },
          },
          items: {
            include: {
              product: {
                select: { name: true, sku: true },
              },
            },
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.sale.count({ where }),
    ])

    return NextResponse.json({
      sales,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch sales" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const session = await requireAuth(["ADMIN", "CASHIER"])
  if (session instanceof NextResponse) return session

  try {
    const data = await request.json()
    const { items, payment, discount = 0, tax = 0 } = data

    // Validate items and calculate total
    let subtotal = 0
    const validatedItems = []

    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
      })

      if (!product) {
        return NextResponse.json({ error: `Product not found: ${item.productId}` }, { status: 400 })
      }

      if (product.stock < item.quantity) {
        return NextResponse.json(
          { error: `Insufficient stock for ${product.name}. Available: ${product.stock}` },
          { status: 400 },
        )
      }

      const itemSubtotal = product.sellingPrice * item.quantity
      subtotal += itemSubtotal

      validatedItems.push({
        productId: product.id,
        quantity: item.quantity,
        price: product.sellingPrice,
        subtotal: itemSubtotal,
      })
    }

    const total = subtotal - discount + tax

    // Create sale with transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create the sale
      const sale = await tx.sale.create({
        data: {
          userId: session.user.id,
          total,
          discount,
          tax,
          payment,
          items: {
            create: validatedItems,
          },
        },
        include: {
          items: {
            include: {
              product: true,
            },
          },
          user: {
            select: { name: true },
          },
        },
      })

      // Update stock for each item
      for (const item of validatedItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        })

        // Check if product needs low stock alert
        const updatedProduct = await tx.product.findUnique({
          where: { id: item.productId },
        })

        if (updatedProduct && updatedProduct.stock <= updatedProduct.lowStockLimit) {
          // Create or update alert
          await tx.alert.upsert({
            where: { productId: item.productId },
            update: {
              message: `Low stock alert: ${updatedProduct.name} (${updatedProduct.sku}) has only ${updatedProduct.stock} items remaining`,
              resolved: false,
            },
            create: {
              productId: item.productId,
              message: `Low stock alert: ${updatedProduct.name} (${updatedProduct.sku}) has only ${updatedProduct.stock} items remaining`,
            },
          })
        }
      }

      return sale
    })

    return NextResponse.json(result, { status: 201 })
  } catch (error: any) {
    console.error("Sale creation error:", error)
    return NextResponse.json({ error: "Failed to create sale" }, { status: 500 })
  }
}

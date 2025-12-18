import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth-utils"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await requireAuth()
  if (session instanceof NextResponse) return session

  try {
    const product = await prisma.product.findUnique({
      where: { id: params.id },
      include: {
        supplier: true,
        sales: {
          include: {
            sale: true,
          },
        },
      },
    })

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    return NextResponse.json(product)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch product" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await requireAuth(["ADMIN"])
  if (session instanceof NextResponse) return session

  try {
    const data = await request.json()

    const product = await prisma.product.update({
      where: { id: params.id },
      data: {
        name: data.name,
        category: data.category,
        size: data.size,
        color: data.color,
        supplierId: data.supplierId || null,
        purchasePrice: Number.parseFloat(data.purchasePrice),
        sellingPrice: Number.parseFloat(data.sellingPrice),
        stock: Number.parseInt(data.stock),
        lowStockLimit: Number.parseInt(data.lowStockLimit),
      },
      include: {
        supplier: true,
      },
    })

    return NextResponse.json(product)
  } catch (error) {
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await requireAuth(["ADMIN"])
  if (session instanceof NextResponse) return session

  try {
    await prisma.product.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ message: "Product deleted successfully" })
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete product" }, { status: 500 })
  }
}

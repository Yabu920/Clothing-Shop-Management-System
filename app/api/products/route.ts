import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth-utils"

export async function GET(request: NextRequest) {
  const session = await requireAuth()
  if (session instanceof NextResponse) return session

  const { searchParams } = new URL(request.url)
  const search = searchParams.get("search")
  const category = searchParams.get("category")
  const supplier = searchParams.get("supplier")
  const lowStock = searchParams.get("lowStock")
  const page = Number.parseInt(searchParams.get("page") || "1")
  const limit = Number.parseInt(searchParams.get("limit") || "10")

  try {
    const where: any = {}

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { sku: { contains: search, mode: "insensitive" } },
        { color: { contains: search, mode: "insensitive" } },
      ]
    }

    if (category) where.category = category
    if (supplier) where.supplierId = supplier
    if (lowStock === "true") {
      where.stock = { lte: prisma.$queryRaw`stock <= low_stock_limit` }
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          supplier: true,
          _count: {
            select: { sales: true },
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.product.count({ where }),
    ])

    return NextResponse.json({
      products,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const session = await requireAuth(["ADMIN"])
  if (session instanceof NextResponse) return session

  try {
    const data = await request.json()

    const product = await prisma.product.create({
      data: {
        sku: data.sku,
        name: data.name,
        category: data.category,
        size: data.size,
        color: data.color,
        supplierId: data.supplierId || null,
        purchasePrice: Number.parseFloat(data.purchasePrice),
        sellingPrice: Number.parseFloat(data.sellingPrice),
        stock: Number.parseInt(data.stock),
        lowStockLimit: Number.parseInt(data.lowStockLimit) || 5,
      },
      include: {
        supplier: true,
      },
    })

    return NextResponse.json(product, { status: 201 })
  } catch (error: any) {
    if (error.code === "P2002") {
      return NextResponse.json({ error: "SKU already exists" }, { status: 400 })
    }
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 })
  }
}

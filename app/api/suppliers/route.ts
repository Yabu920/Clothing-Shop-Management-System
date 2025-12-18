import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth-utils"

export async function GET() {
  try {
    console.log("[v0] Suppliers API: Starting GET request")

    const session = await requireAuth()
    console.log("[v0] Suppliers API: Auth check completed", { hasSession: !!session })

    if (session instanceof NextResponse) {
      console.log("[v0] Suppliers API: Auth failed, returning response")
      return session
    }

    console.log("[v0] Suppliers API: Fetching suppliers from database")
    const suppliers = await prisma.supplier.findMany({
      include: {
        _count: {
          select: { products: true },
        },
      },
      orderBy: { name: "asc" },
    })

    console.log("[v0] Suppliers API: Successfully fetched suppliers", { count: suppliers.length })
    return NextResponse.json(suppliers)
  } catch (error) {
    console.error("[v0] Suppliers API: Error occurred", error)
    return NextResponse.json(
      {
        error: "Failed to fetch suppliers",
        details: error instanceof Error ? error.message : "Unknown error",
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
  const session = await requireAuth(["ADMIN"])
  if (session instanceof NextResponse) return session

  try {
    const data = await request.json()

    const supplier = await prisma.supplier.create({
      data: {
        name: data.name,
        contact: data.contact || null,
        email: data.email || null,
        phone: data.phone || null,
        address: data.address || null,
      },
    })

    return NextResponse.json(supplier, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Failed to create supplier" }, { status: 500 })
  }
}

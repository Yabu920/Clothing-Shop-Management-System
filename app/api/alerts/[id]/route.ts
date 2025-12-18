import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth-utils"

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await requireAuth()
  if (session instanceof NextResponse) return session

  try {
    const data = await request.json()

    const alert = await prisma.alert.update({
      where: { id: params.id },
      data: {
        resolved: data.resolved,
      },
      include: {
        product: {
          select: {
            name: true,
            sku: true,
            stock: true,
            lowStockLimit: true,
          },
        },
      },
    })

    return NextResponse.json(alert)
  } catch (error) {
    return NextResponse.json({ error: "Failed to update alert" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await requireAuth(["ADMIN"])
  if (session instanceof NextResponse) return session

  try {
    await prisma.alert.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ message: "Alert deleted successfully" })
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete alert" }, { status: 500 })
  }
}

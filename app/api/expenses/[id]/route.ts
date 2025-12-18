import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth-utils"

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await requireAuth(["ADMIN", "ACCOUNTANT"])
  if (session instanceof NextResponse) return session

  try {
    const data = await request.json()

    const expense = await prisma.expense.update({
      where: { id: params.id },
      data: {
        category: data.category,
        amount: Number.parseFloat(data.amount),
        note: data.note || null,
      },
      include: {
        user: {
          select: { name: true, email: true },
        },
      },
    })

    return NextResponse.json(expense)
  } catch (error) {
    return NextResponse.json({ error: "Failed to update expense" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await requireAuth(["ADMIN", "ACCOUNTANT"])
  if (session instanceof NextResponse) return session

  try {
    await prisma.expense.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ message: "Expense deleted successfully" })
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete expense" }, { status: 500 })
  }
}

import { type NextRequest, NextResponse } from "next/server"
import { requireAuth } from "@/lib/auth-utils"
import { testSMSConnection } from "@/lib/sms-service"

export async function POST(request: NextRequest) {
  const session = await requireAuth(["ADMIN"])
  if (session instanceof NextResponse) return session

  try {
    const { phoneNumber } = await request.json()

    if (!phoneNumber) {
      return NextResponse.json({ error: "Phone number is required" }, { status: 400 })
    }

    const success = await testSMSConnection(phoneNumber)

    if (success) {
      return NextResponse.json({ message: "Test SMS sent successfully" })
    } else {
      return NextResponse.json({ error: "Failed to send test SMS" }, { status: 500 })
    }
  } catch (error) {
    return NextResponse.json({ error: "Failed to send test SMS" }, { status: 500 })
  }
}

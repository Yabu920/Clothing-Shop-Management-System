import twilio from "twilio"

const accountSid = process.env.TWILIO_ACCOUNT_SID
const authToken = process.env.TWILIO_AUTH_TOKEN
const fromNumber = process.env.TWILIO_PHONE_NUMBER

let twilioClient: twilio.Twilio | null = null

if (accountSid && authToken) {
  twilioClient = twilio(accountSid, authToken)
}

export interface SMSMessage {
  to: string
  message: string
}

export async function sendSMS({ to, message }: SMSMessage): Promise<boolean> {
  if (!twilioClient || !fromNumber) {
    console.warn("Twilio not configured. SMS not sent.")
    return false
  }

  try {
    const result = await twilioClient.messages.create({
      body: message,
      from: fromNumber,
      to: to,
    })

    console.log(`SMS sent successfully: ${result.sid}`)
    return true
  } catch (error) {
    console.error("Failed to send SMS:", error)
    return false
  }
}

export async function sendLowStockAlert(
  adminPhone: string,
  productName: string,
  sku: string,
  currentStock: number,
  shopName = "Your Store",
): Promise<boolean> {
  const message = `🚨 LOW STOCK ALERT - ${shopName}

Product: ${productName}
SKU: ${sku}
Current Stock: ${currentStock}

Please restock soon to avoid stockouts.

- ${shopName} Management System`

  return sendSMS({
    to: adminPhone,
    message,
  })
}

export async function testSMSConnection(phoneNumber: string): Promise<boolean> {
  const message = `Test message from your Clothing Shop Management System. SMS integration is working correctly!`

  return sendSMS({
    to: phoneNumber,
    message,
  })
}

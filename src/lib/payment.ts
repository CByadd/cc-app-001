import crypto from "crypto";
import { PaymentError } from "@/types/payment";

export function verifyPaymentSignature(
  razorpay_order_id: string,
  razorpay_payment_id: string,
  razorpay_signature: string
): boolean {
  const key_secret = process.env.RAZORPAY_KEY_SECRET;

  if (!key_secret) {
    throw new PaymentError(
      "MISSING_CREDENTIALS",
      "Razorpay Key Secret is not configured on the server",
      500
    );
  }

  const body = razorpay_order_id + "|" + razorpay_payment_id;

  const expectedSignature = crypto
    .createHmac("sha256", key_secret)
    .update(body)
    .digest("hex");

  return expectedSignature === razorpay_signature;
}

export function verifyWebhookSignature(
  body: string,
  signature: string,
  webhookSecret: string
): boolean {
  const expectedSignature = crypto
    .createHmac("sha256", webhookSecret)
    .update(body)
    .digest("hex");

  return expectedSignature === signature;
}

export function logPaymentEvent(event: string, details: Record<string, unknown>): void {
  const log = {
    timestamp: new Date().toISOString(),
    event,
    details,
  };
  console.log("[PAYMENT]", JSON.stringify(log, null, 2));
}

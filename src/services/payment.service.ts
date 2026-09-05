import crypto from "crypto";
import Razorpay from "razorpay";
import { PaymentError } from "@/types/payment";

let razorpayInstance: Razorpay | null = null;

function maskKey(key: string): string {
  if (!key || key.length < 8) return "***";
  return key.substring(0, 4) + "****" + key.substring(key.length - 4);
}

function logEnv(): void {
  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;
  const pub_key = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
  console.log("[PAYMENT-SERVICE] Env:", JSON.stringify({
    RAZORPAY_KEY_ID: key_id ? maskKey(key_id) : "NOT SET",
    RAZORPAY_KEY_SECRET: key_secret ? maskKey(key_secret) : "NOT SET",
    NEXT_PUBLIC_RAZORPAY_KEY_ID: pub_key ? maskKey(pub_key) : "NOT SET",
    key_id_set: !!key_id,
    key_secret_set: !!key_secret,
    pub_key_set: !!pub_key,
    NODE_ENV: process.env.NODE_ENV,
  }));
}

function getInstance(): Razorpay {
  if (razorpayInstance) return razorpayInstance;

  logEnv();

  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;

  if (!key_id || !key_secret) {
    throw new PaymentError("MISSING_CREDENTIALS", "Razorpay credentials not configured", 401);
  }
  if (!key_id.startsWith("rzp_")) {
    throw new PaymentError("MISSING_CREDENTIALS", "Invalid Razorpay key format", 401);
  }

  console.log("[PAYMENT-SERVICE] Creating instance:", maskKey(key_id));
  razorpayInstance = new Razorpay({ key_id, key_secret });
  return razorpayInstance;
}

function resetInstance(): void {
  razorpayInstance = null;
}

export function getPublicKey(): string | null {
  return process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || null;
}

export function getServerKey(): string | null {
  return process.env.RAZORPAY_KEY_ID || null;
}

function extractRazorpayError(error: unknown): { message: string; statusCode: number } {
  const err = error as Record<string, unknown>;

  if (err.statusCode === 401 && err.error && typeof err.error === "object") {
    const desc = ((err.error as Record<string, unknown>).description as string) || "Authentication failed";
    return { message: desc, statusCode: 401 };
  }
  if (err.body) {
    try {
      const body = typeof err.body === "string" ? JSON.parse(err.body) : err.body;
      const desc = body.error?.description || body.error;
      if (desc) return { message: String(desc), statusCode: (err.statusCode as number) || 500 };
    } catch {
      return { message: String(err.body), statusCode: (err.statusCode as number) || 500 };
    }
  }
  if (err.error && typeof err.error === "object" && (err.error as Record<string, unknown>).description) {
    return {
      message: String((err.error as Record<string, unknown>).description),
      statusCode: (err.statusCode as number) || 500,
    };
  }
  if (err.description) return { message: err.description as string, statusCode: (err.statusCode as number) || 500 };
  if (err.message) return { message: err.message as string, statusCode: (err.statusCode as number) || 500 };
  return { message: "Unknown error", statusCode: 500 };
}

export interface CreateOrderParams {
  amount: number;
  currency?: string;
  receipt?: string;
  notes?: Record<string, string>;
}

export interface CreatedOrder {
  id: string;
  amount: number;
  currency: string;
  receipt: string;
  status: string;
}

export async function createOrder(params: CreateOrderParams): Promise<CreatedOrder> {
  const amount = Math.round(params.amount);

  if (!amount || typeof amount !== "number" || amount < 100) {
    throw new PaymentError("INVALID_AMOUNT", "Amount must be at least 100 paise (₹1)", 400);
  }

  const options = {
    amount,
    currency: params.currency || "INR",
    receipt: params.receipt || `receipt_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
    notes: params.notes || {},
  };

  console.log("[PAYMENT-SERVICE] Creating order:", { amount: options.amount, currency: options.currency });

  let lastError: unknown;

  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      if (attempt > 1) resetInstance();
      console.log(`[PAYMENT-SERVICE] Attempt ${attempt}/5`);
      const razorpay = getInstance();
      const raw = await razorpay.orders.create(options) as unknown as Record<string, unknown>;

      const order = {
        id: String(raw.id),
        amount: Number(raw.amount),
        currency: String(raw.currency),
        receipt: String(raw.receipt || options.receipt),
        status: String(raw.status),
      };

      console.log(`[PAYMENT-SERVICE] Order created:`, { id: order.id, amount: order.amount });
      return order;
    } catch (error: unknown) {
      lastError = error;
      const { message, statusCode } = extractRazorpayError(error);
      console.error(`[PAYMENT-SERVICE] Attempt ${attempt} failed:`, { message, statusCode });

      const isRetryable = statusCode === 401 || statusCode === 429;
      if (!isRetryable || attempt >= 5) {
        throw error;
      }

      const delay = Math.min(1000 * Math.pow(2, attempt - 1), 5000);
      console.log(`[PAYMENT-SERVICE] Retry in ${delay}ms`);
      await new Promise(r => setTimeout(r, delay));
    }
  }

  throw lastError;
}

export function verifyPaymentSignature(
  razorpay_order_id: string,
  razorpay_payment_id: string,
  razorpay_signature: string
): boolean {
  const key_secret = process.env.RAZORPAY_KEY_SECRET;

  if (!key_secret) {
    throw new PaymentError("MISSING_CREDENTIALS", "Key Secret not configured", 500);
  }

  const body = razorpay_order_id + "|" + razorpay_payment_id;

  const expected = crypto
    .createHmac("sha256", key_secret)
    .update(body)
    .digest("hex");

  const valid = expected === razorpay_signature;

  console.log("[PAYMENT-SERVICE] Signature verify:", {
    order_id: razorpay_order_id?.substring(0, 20) + "...",
    payment_id: razorpay_payment_id?.substring(0, 20) + "...",
    valid,
  });

  return valid;
}

export function verifyWebhookSignature(
  body: string,
  signature: string,
  webhookSecret: string
): boolean {
  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(body)
    .digest("hex");
  return expected === signature;
}

export function logEvent(event: string, details: Record<string, unknown>): void {
  console.log("[PAYMENT]", JSON.stringify({ timestamp: new Date().toISOString(), event, details }));
}

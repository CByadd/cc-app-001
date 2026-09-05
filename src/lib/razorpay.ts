import Razorpay from "razorpay";
import { PaymentError } from "@/types/payment";

let razorpayInstance: Razorpay | null = null;

function maskKey(key: string): string {
  if (!key || key.length < 8) return "***";
  return key.substring(0, 4) + "****" + key.substring(key.length - 4);
}

function logEnvStatus(source: string): void {
  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;
  const pub_key = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
  console.log(`[RAZORPAY] ${source}:`, JSON.stringify({
    RAZORPAY_KEY_ID: key_id ? maskKey(key_id) : "NOT SET",
    RAZORPAY_KEY_SECRET: key_secret ? maskKey(key_secret) : "NOT SET",
    NEXT_PUBLIC_RAZORPAY_KEY_ID: pub_key ? maskKey(pub_key) : "NOT SET",
    key_id_present: !!key_id,
    key_secret_present: !!key_secret,
    pub_key_present: !!pub_key,
    NODE_ENV: process.env.NODE_ENV,
  }));
}

export function getRazorpayInstance(): Razorpay {
  if (razorpayInstance) {
    return razorpayInstance;
  }

  logEnvStatus("Initializing Razorpay");

  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;

  if (!key_id || !key_secret) {
    console.error("[RAZORPAY] Missing credentials", {
      key_id_set: !!key_id,
      key_secret_set: !!key_secret,
    });
    throw new PaymentError(
      "MISSING_CREDENTIALS",
      "Razorpay credentials are not configured on the server",
      401
    );
  }

  if (!key_id.startsWith("rzp_")) {
    console.error("[RAZORPAY] Invalid key format");
    throw new PaymentError(
      "MISSING_CREDENTIALS",
      "Razorpay key format is invalid",
      401
    );
  }

  console.log("[RAZORPAY] Creating new instance with key:", maskKey(key_id));
  razorpayInstance = new Razorpay({ key_id, key_secret });
  return razorpayInstance;
}

export function getRazorpayKeyId(): string | null {
  return process.env.RAZORPAY_KEY_ID || null;
}

export function getPublicRazorpayKeyId(): string | null {
  return process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || null;
}

export function validateAmount(amount: number): void {
  if (!amount || typeof amount !== "number" || amount < 100) {
    console.error("[RAZORPAY] Invalid amount:", { amount, type: typeof amount });
    throw new PaymentError(
      "INVALID_AMOUNT",
      "Amount must be at least 100 paise (₹1)",
      400
    );
  }
}

export function generateReceipt(prefix: string = "receipt"): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
}

export function extractRazorpayError(error: unknown): { message: string; statusCode: number } {
  const err = error as Record<string, unknown>;

  if (err.statusCode === 401 && err.error && typeof err.error === "object") {
    const errObj = err.error as Record<string, unknown>;
    const desc = (errObj.description as string) || (errObj.code as string) || "Authentication failed";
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

  if (err.description) {
    return { message: err.description as string, statusCode: (err.statusCode as number) || 500 };
  }

  if (err.message) {
    return { message: err.message as string, statusCode: (err.statusCode as number) || 500 };
  }

  return { message: "Unknown error", statusCode: 500 };
}

export function resetRazorpayInstance(): void {
  razorpayInstance = null;
  console.log("[RAZORPAY] Instance reset (forced)");
}

export async function createRazorpayOrderWithRetry(
  options: { amount: number; currency: string; receipt: string; notes?: Record<string, string> },
  maxRetries: number = 5
): Promise<RazorpayOrder> {
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      if (attempt > 1) {
        resetRazorpayInstance();
      }
      console.log(`[RAZORPAY] Order creation attempt ${attempt}/${maxRetries}`);
      const razorpay = getRazorpayInstance();
      const raw = await razorpay.orders.create(options) as unknown as Record<string, unknown>;
      const order = normalizeOrder(raw);
      console.log(`[RAZORPAY] Order created on attempt ${attempt}:`, order.id);
      return order;
    } catch (error: unknown) {
      lastError = error;
      const { message, statusCode } = extractRazorpayError(error);
      console.error(`[RAZORPAY] Attempt ${attempt} failed:`, { message, statusCode });

      if (statusCode !== 401 || attempt >= maxRetries) {
        throw error;
      }

      const delay = Math.min(1000 * Math.pow(2, attempt - 1), 5000);
      console.log(`[RAZORPAY] Retrying in ${delay}ms...`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  throw lastError;
}

interface RazorpayOrder {
  id: string;
  amount: number;
  currency: string;
  receipt: string;
  status: string;
  entity: string;
  amount_due: number;
  amount_paid: number;
  attempts: number;
  created_at: number;
  notes: Record<string, string>;
  offer_id: string | null;
}

function normalizeOrder(raw: Record<string, unknown>): RazorpayOrder {
  return {
    id: String(raw.id || ""),
    amount: Number(raw.amount) || 0,
    currency: String(raw.currency || "INR"),
    receipt: String(raw.receipt || ""),
    status: String(raw.status || ""),
    entity: String(raw.entity || ""),
    amount_due: Number(raw.amount_due) || 0,
    amount_paid: Number(raw.amount_paid) || 0,
    attempts: Number(raw.attempts) || 0,
    created_at: Number(raw.created_at) || 0,
    notes: (raw.notes as Record<string, string>) || {},
    offer_id: raw.offer_id ? String(raw.offer_id) : null,
  };
}

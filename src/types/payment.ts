export interface RazorpayOrderRequest {
  amount: number;
  currency?: string;
  receipt?: string;
  notes?: Record<string, string>;
}

export interface RazorpayOrderResponse {
  order_id: string;
  amount: number;
  currency: string;
  receipt: string;
  status: string;
  attempts: number;
  created_at: number;
}

export interface PaymentVerificationRequest {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface PaymentVerificationResponse {
  success: boolean;
  message: string;
  paymentId?: string;
  orderId?: string;
}

export interface WebhookPayload {
  event: string;
  payload: {
    payment?: {
      entity: {
        id: string;
        order_id: string;
        status: string;
        amount: number;
        currency: string;
        method: string;
        description: string;
        email: string;
        contact: string;
        fee: number;
        tax: number;
        error_code: string;
        error_description: string;
        created_at: number;
      };
    };
    order?: {
      entity: {
        id: string;
        amount: number;
        currency: string;
        receipt: string;
        status: string;
        attempts: number;
        created_at: number;
      };
    };
  };
  created_at: number;
}

export interface CheckoutCartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  category: string;
}

export interface SavedOrder {
  id: string;
  date: string;
  status: string;
  items: CheckoutCartItem[];
  total: number;
  details: {
    fullName: string;
    email: string;
    phone: string;
  };
  address: {
    street: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  payment: {
    method: string;
    razorpayPaymentId?: string;
    razorpayOrderId?: string;
    razorpaySignature?: string;
    status?: string;
  };
  transaction?: {
    id: string;
    amount: number;
    currency: string;
    status: string;
    method: string;
    created_at: number;
  };
}

export type PaymentErrorCode =
  | "INVALID_AMOUNT"
  | "MISSING_CREDENTIALS"
  | "ORDER_CREATION_FAILED"
  | "MISSING_VERIFICATION_FIELDS"
  | "SIGNATURE_MISMATCH"
  | "VERIFICATION_FAILED"
  | "INVALID_WEBHOOK_SIGNATURE"
  | "WEBHOOK_VERIFICATION_FAILED"
  | "DATABASE_ERROR"
  | "NETWORK_ERROR"
  | "INTERNAL_SERVER_ERROR";

export class PaymentError extends Error {
  code: PaymentErrorCode;
  statusCode: number;

  constructor(code: PaymentErrorCode, message: string, statusCode: number = 500) {
    super(message);
    this.code = code;
    this.statusCode = statusCode;
    this.name = "PaymentError";
  }
}

export interface PaymentLog {
  timestamp: string;
  event: string;
  details: Record<string, unknown>;
}

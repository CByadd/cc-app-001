import { NextRequest, NextResponse } from "next/server";
import { verifyPaymentSignature, logEvent } from "@/services/payment.service";
import { PaymentError } from "@/types/payment";

export async function POST(req: NextRequest) {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = await req.json();

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      const missing: string[] = [];
      if (!razorpay_order_id) missing.push("razorpay_order_id");
      if (!razorpay_payment_id) missing.push("razorpay_payment_id");
      if (!razorpay_signature) missing.push("razorpay_signature");
      return NextResponse.json(
        { success: false, error: `Missing: ${missing.join(", ")}`, code: "MISSING_VERIFICATION_FIELDS" },
        { status: 400 }
      );
    }

    console.log("[VERIFY] Verifying:", {
      order_id: razorpay_order_id.substring(0, 20) + "...",
      payment_id: razorpay_payment_id.substring(0, 20) + "...",
      signature: razorpay_signature.substring(0, 10) + "...",
    });

    const isValid = verifyPaymentSignature(razorpay_order_id, razorpay_payment_id, razorpay_signature);

    if (isValid) {
      logEvent("Payment verified", { order_id: razorpay_order_id, payment_id: razorpay_payment_id });
      return NextResponse.json({
        success: true,
        message: "Payment verified successfully",
        paymentId: razorpay_payment_id,
        orderId: razorpay_order_id,
      });
    }

    logEvent("Signature mismatch", { order_id: razorpay_order_id, payment_id: razorpay_payment_id });
    return NextResponse.json(
      { success: false, error: "Invalid Razorpay Signature. Payment verification failed.", code: "SIGNATURE_MISMATCH" },
      { status: 400 }
    );
  } catch (error: unknown) {
    console.error("[VERIFY] Error:", error);
    if (error instanceof PaymentError) {
      return NextResponse.json({ success: false, error: error.message, code: error.code }, { status: error.statusCode });
    }
    const err = error as Error;
    logEvent("Verification failed", { error: err.message });
    return NextResponse.json(
      { success: false, error: `Verification failed: ${err.message}`, code: "VERIFICATION_FAILED" },
      { status: 500 }
    );
  }
}
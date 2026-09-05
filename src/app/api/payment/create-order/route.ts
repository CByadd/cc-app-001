import { NextRequest, NextResponse } from "next/server";
import { createOrder, logEvent, getServerKey, getPublicKey } from "@/services/payment.service";
import { PaymentError } from "@/types/payment";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { amount, currency, receipt, notes } = body;

    console.log("[CREATE-ORDER] Incoming:", {
      amount,
      currency,
      has_receipt: !!receipt,
      has_notes: !!notes,
      server_key_set: !!getServerKey(),
      pub_key: getPublicKey()?.substring(0, 8) + "***",
    });

    const order = await createOrder({ amount, currency, receipt, notes });

    logEvent("Order created", { order_id: order.id, amount: order.amount, currency: order.currency });

    return NextResponse.json({
      success: true,
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      receipt: order.receipt,
      status: order.status,
    });
  } catch (error: unknown) {
    console.error("[CREATE-ORDER] Error:", error);

    if (error instanceof PaymentError) {
      return NextResponse.json(
        { success: false, error: error.message, code: error.code },
        { status: error.statusCode }
      );
    }

    const err = error as Record<string, unknown>;
    let details = "Unknown error";
    let statusCode = 500;

    if (err.statusCode === 401 && err.error && typeof err.error === "object") {
      details = String((err.error as Record<string, unknown>).description || "Authentication failed");
      statusCode = 401;
    } else if (err.body) {
      try {
        const body = typeof err.body === "string" ? JSON.parse(err.body) : err.body;
        details = body.error?.description || body.error || details;
      } catch { details = String(err.body); }
    } else if (err.error && typeof err.error === "object" && (err.error as Record<string, unknown>).description) {
      details = String((err.error as Record<string, unknown>).description);
    } else if (err.description) {
      details = String(err.description);
    } else if (err.message) {
      details = String(err.message);
    }

    logEvent("Order creation failed", { error: details, statusCode });

    return NextResponse.json(
      { success: false, error: `Order creation failed: ${details}`, code: "ORDER_CREATION_FAILED" },
      { status: statusCode }
    );
  }
}
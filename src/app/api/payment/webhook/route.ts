import { NextRequest, NextResponse } from "next/server";
import { verifyWebhookSignature, logEvent } from "@/services/payment.service";
import { WebhookPayload } from "@/types/payment";

export async function POST(req: NextRequest) {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!webhookSecret) {
      logEvent("Webhook secret not configured", {});
      return NextResponse.json({ error: "Webhook secret not configured" }, { status: 500 });
    }

    const body = await req.text();
    const signature = req.headers.get("x-razorpay-signature") || "";
    const isValid = verifyWebhookSignature(body, signature, webhookSecret);

    if (!isValid) {
      logEvent("Invalid webhook signature", {});
      return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
    }

    const payload: WebhookPayload = JSON.parse(body);
    logEvent("Webhook received", { event: payload.event, created_at: payload.created_at });

    switch (payload.event) {
      case "payment.captured": {
        const payment = payload.payload.payment?.entity;
        if (payment) {
          logEvent("Payment captured via webhook", {
            payment_id: payment.id,
            order_id: payment.order_id,
            status: payment.status,
            amount: payment.amount,
            method: payment.method,
          });
        }
        break;
      }
      case "payment.failed": {
        const fp = payload.payload.payment?.entity;
        if (fp) {
          logEvent("Payment failed via webhook", {
            payment_id: fp.id,
            order_id: fp.order_id,
            error: fp.error_description,
            code: fp.error_code,
          });
        }
        break;
      }
      case "order.paid": {
        const order = payload.payload.order?.entity;
        if (order) {
          logEvent("Order paid via webhook", { order_id: order.id, amount: order.amount });
        }
        break;
      }
      default:
        logEvent("Unhandled webhook event", { event: payload.event });
    }

    return NextResponse.json({ status: "ok" });
  } catch (error: unknown) {
    const err = error as Error;
    logEvent("Webhook processing failed", { error: err.message });
    return NextResponse.json({ error: `Webhook failed: ${err.message}` }, { status: 500 });
  }
}
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getShippingSettings, updateShippingSettings } from "@/lib/shipping";

export async function GET() {
  try {
    const settings = getShippingSettings();
    return NextResponse.json({ success: true, data: settings });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to fetch shipping settings" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { shippingEnabled, defaultCharge, freeShippingThreshold } = body;

    if (defaultCharge !== undefined && defaultCharge < 0) {
      return NextResponse.json({ success: false, error: "Shipping charge cannot be negative" }, { status: 400 });
    }
    if (freeShippingThreshold !== undefined && freeShippingThreshold < 0) {
      return NextResponse.json({ success: false, error: "Free shipping threshold cannot be less than zero" }, { status: 400 });
    }

    const settings = updateShippingSettings({
      ...(shippingEnabled !== undefined && { shippingEnabled }),
      ...(defaultCharge !== undefined && { defaultCharge }),
      ...(freeShippingThreshold !== undefined && { freeShippingThreshold }),
    });

    revalidatePath("/cart");
    revalidatePath("/checkout");

    return NextResponse.json({ success: true, data: settings });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to update shipping settings" }, { status: 500 });
  }
}

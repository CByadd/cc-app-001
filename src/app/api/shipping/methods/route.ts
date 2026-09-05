import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getShippingMethods, createShippingMethod } from "@/lib/shipping";

export async function GET() {
  try {
    const methods = getShippingMethods();
    return NextResponse.json({ success: true, data: methods.sort((a, b) => a.charge - b.charge) });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to fetch shipping methods" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, charge, deliveryTime, isActive } = body;

    if (!name?.trim()) {
      return NextResponse.json({ success: false, error: "Shipping method name is required" }, { status: 400 });
    }
    if (charge === undefined || charge < 0) {
      return NextResponse.json({ success: false, error: "Shipping charge cannot be negative" }, { status: 400 });
    }
    if (!deliveryTime?.trim()) {
      return NextResponse.json({ success: false, error: "Delivery time is required" }, { status: 400 });
    }

    const existing = getShippingMethods().find((m) => m.name.toLowerCase() === name.trim().toLowerCase());
    if (existing) {
      return NextResponse.json({ success: false, error: "A shipping method with this name already exists" }, { status: 409 });
    }

    const method = createShippingMethod({
      name: name.trim(),
      charge,
      deliveryTime: deliveryTime.trim(),
      isActive: isActive ?? true,
    });

    revalidatePath("/cart");
    revalidatePath("/checkout");

    return NextResponse.json({ success: true, data: method }, { status: 201 });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to create shipping method" }, { status: 500 });
  }
}

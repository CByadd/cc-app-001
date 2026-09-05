import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getShippingMethods, updateShippingMethod, deleteShippingMethod } from "@/lib/shipping";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { name, charge, deliveryTime, isActive } = body;

    if (name !== undefined && !name.trim()) {
      return NextResponse.json({ success: false, error: "Shipping method name is required" }, { status: 400 });
    }
    if (charge !== undefined && charge < 0) {
      return NextResponse.json({ success: false, error: "Shipping charge cannot be negative" }, { status: 400 });
    }
    if (deliveryTime !== undefined && !deliveryTime.trim()) {
      return NextResponse.json({ success: false, error: "Delivery time is required" }, { status: 400 });
    }

    if (name !== undefined) {
      const existing = getShippingMethods().find(
        (m) => m.name.toLowerCase() === name.trim().toLowerCase() && m.id !== parseInt(id)
      );
      if (existing) {
        return NextResponse.json({ success: false, error: "A shipping method with this name already exists" }, { status: 409 });
      }
    }

    const updated = updateShippingMethod(parseInt(id), {
      ...(name !== undefined && { name: name.trim() }),
      ...(charge !== undefined && { charge }),
      ...(deliveryTime !== undefined && { deliveryTime: deliveryTime.trim() }),
      ...(isActive !== undefined && { isActive }),
    });

    if (!updated) {
      return NextResponse.json({ success: false, error: "Shipping method not found" }, { status: 404 });
    }

    revalidatePath("/cart");
    revalidatePath("/checkout");

    return NextResponse.json({ success: true, data: updated });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to update shipping method" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const deleted = deleteShippingMethod(parseInt(id));
    if (!deleted) {
      return NextResponse.json({ success: false, error: "Shipping method not found" }, { status: 404 });
    }

    revalidatePath("/cart");
    revalidatePath("/checkout");

    return NextResponse.json({ success: true, message: "Shipping method deleted" });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to delete shipping method" }, { status: 500 });
  }
}

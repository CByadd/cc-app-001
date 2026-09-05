import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getWebsiteSettings, updateWebsiteSettings } from "@/lib/websiteSettings";
import { isAuthorizedAdmin } from "@/lib/adminAuth";
import { validateWebsiteSettings, WebsiteSettings } from "@/types/websiteSettings";

export const dynamic = "force-dynamic";

// GET: public — returns the website contact/social settings shown in the footer.
export async function GET() {
  try {
    return NextResponse.json({ success: true, data: getWebsiteSettings() });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to fetch website settings" }, { status: 500 });
  }
}

async function handleUpdate(req: NextRequest) {
  if (!isAuthorizedAdmin(req)) {
    return NextResponse.json({ success: false, error: "Unauthorized. Please log in again." }, { status: 401 });
  }

  let body: Partial<Record<keyof WebsiteSettings, unknown>>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: "Invalid request body" }, { status: 400 });
  }

  // Validate against the merged final state so cross-field checks (e.g. WhatsApp
  // enabled requires a number) always see complete data, even for partial updates.
  const current = getWebsiteSettings();
  const { errors, sanitized } = validateWebsiteSettings({ ...current, ...body });
  if (Object.keys(errors).length > 0 || Object.keys(sanitized).length === 0) {
    return NextResponse.json(
      { success: false, error: Object.values(errors)[0] || "No valid fields to update", errors },
      { status: 400 }
    );
  }

  try {
    const settings = updateWebsiteSettings(sanitized as Partial<WebsiteSettings>);
    revalidatePath("/", "layout");
    revalidatePath("/contact");
    return NextResponse.json({ success: true, data: settings });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to save website settings" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  return handleUpdate(req);
}

export async function PATCH(req: NextRequest) {
  return handleUpdate(req);
}

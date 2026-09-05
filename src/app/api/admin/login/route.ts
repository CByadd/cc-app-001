import { NextRequest, NextResponse } from "next/server";
import { createAdminToken, verifyAdminCredentials } from "@/lib/adminAuth";

export async function POST(req: NextRequest) {
  try {
    const { username, password } = await req.json();

    if (!username || !password || !verifyAdminCredentials(username, password)) {
      return NextResponse.json({ success: false, error: "Invalid credentials. Access denied." }, { status: 401 });
    }

    const { token, expiresAt } = createAdminToken();
    return NextResponse.json({ success: true, data: { token, expiresAt } });
  } catch {
    return NextResponse.json({ success: false, error: "Login failed" }, { status: 500 });
  }
}

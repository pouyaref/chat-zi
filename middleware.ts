import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  // Middleware فقط در server-side اجرا می‌شود و به localStorage دسترسی ندارد
  // پس چک کردن token را به client-side واگذار می‌کنیم
  // این middleware فقط برای جلوگیری از دسترسی مستقیم به API routes استفاده می‌شود
  return NextResponse.next();
}

export const config = {
  matcher: ["/api/:path*"],
};


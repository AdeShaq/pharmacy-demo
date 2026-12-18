import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/session";

const RULES: [string, string[]][] = [
  ["/admin", ["ADMIN"]],
  ["/pharmacist", ["PHARMACIST", "ADMIN"]],
  ["/checkout", []],
  ["/orders", []],
  ["/account", []],
  ["/api/prescriptions", []],
];

export async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const rule = RULES.find(([p]) => path === p || path.startsWith(p + "/"));
  if (!rule) return NextResponse.next();
  const s = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);
  if (!s) {
    const url = new URL("/login", req.url);
    url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }
  if (rule[1].length && !rule[1].includes(s.role)) return NextResponse.redirect(new URL("/", req.url));
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*", "/pharmacist/:path*", "/checkout/:path*", "/orders/:path*", "/account/:path*", "/api/prescriptions/:path*"] };

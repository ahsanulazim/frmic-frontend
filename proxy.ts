import {
  canAccessDashboard,
  getDefaultRouteForRole,
  type UserRole,
} from "@/lib/auth-role";
import { NextRequest, NextResponse } from "next/server";

const guestRoutes = ["/login", "/register"];

async function getSessionUser(
  sessionCookie: string,
): Promise<{ role: UserRole } | null> {
  const serverUrl = process.env.NEXT_PUBLIC_SERVER_URL;
  if (!serverUrl) return null;

  try {
    const res = await fetch(`${serverUrl}/api/users/me`, {
      headers: {
        Cookie: `session=${sessionCookie}`,
      },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { user?: { role?: UserRole } };
    return data.user?.role ? { role: data.user.role } : null;
  } catch {
    return null;
  }
}

export async function proxy(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;
  const sessionCookie = req.cookies.get("session")?.value;

  const isDashboard = pathname.startsWith("/dashboard");
  const isMyAccount = pathname.startsWith("/my-account");

  if (isDashboard || isMyAccount) {
    if (!sessionCookie) {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    const user = await getSessionUser(sessionCookie);
    if (!user) {
      const response = NextResponse.redirect(
        new URL("/login?session=invalid", req.url),
      );
      response.cookies.delete("session");
      return response;
    }

    if (isDashboard && !canAccessDashboard(user.role)) {
      return NextResponse.redirect(new URL("/my-account", req.url));
    }

    if (isMyAccount && canAccessDashboard(user.role)) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    return NextResponse.next();
  }

  if (guestRoutes.includes(pathname) && sessionCookie) {
    if (searchParams.get("session") === "invalid") {
      const response = NextResponse.next();
      response.cookies.delete("session");
      return response;
    }

    const user = await getSessionUser(sessionCookie);
    if (user) {
      return NextResponse.redirect(
        new URL(getDefaultRouteForRole(user.role), req.url),
      );
    }

    const response = NextResponse.next();
    response.cookies.delete("session");
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/my-account/:path*", "/login", "/register"],
};

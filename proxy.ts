import { NextRequest, NextResponse } from "next/server";

const guestRoutes = ["/login", "/register"];

async function hasValidSession(sessionCookie: string): Promise<boolean> {
  const serverUrl = process.env.NEXT_PUBLIC_SERVER_URL;
  if (!serverUrl) return false;

  try {
    const res = await fetch(`${serverUrl}/api/users/me`, {
      headers: {
        Cookie: `session=${sessionCookie}`,
      },
      cache: "no-store",
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function proxy(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;
  const sessionCookie = req.cookies.get("session")?.value;

  if (pathname.startsWith("/dashboard") && !sessionCookie) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  if (guestRoutes.includes(pathname) && sessionCookie) {
    if (searchParams.get("session") === "invalid") {
      const response = NextResponse.next();
      response.cookies.delete("session");
      return response;
    }

    const valid = await hasValidSession(sessionCookie);
    if (valid) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    const response = NextResponse.next();
    response.cookies.delete("session");
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/register"],
};

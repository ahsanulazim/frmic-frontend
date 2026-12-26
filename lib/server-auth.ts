import type { UserData } from "@/context/UserProvider";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function requireServerUser(): Promise<UserData> {
  const sessionCookie = (await cookies()).get("session")?.value;

  if (!sessionCookie) {
    redirect("/login");
  }

  const baseUrl =
    process.env.API_URL ||
    process.env.NEXT_PUBLIC_SERVER_URL ||
    "http://localhost:5000";

  let user: UserData | null = null;
  try {
    const res = await fetch(`${baseUrl}/api/users/me`, {
      headers: {
        Cookie: `session=${sessionCookie}`,
      },
      cache: "no-store",
    });
    if (res.ok) {
      const data = (await res.json()) as { user: UserData };
      user = data.user;
    }
  } catch {
    user = null;
  }

  if (!user) {
    redirect("/login?session=invalid");
  }

  return user;
}

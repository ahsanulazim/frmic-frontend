import { api } from "@/axios/axios";
import type { UserData } from "@/context/UserProvider";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function requireServerUser(): Promise<UserData> {
  const sessionCookie = (await cookies()).get("session")?.value;

  if (!sessionCookie) {
    redirect("/login");
  }

  let user: UserData | null = null;
  try {
    const { data } = await api.get<{ user: UserData }>("/api/users/me", {
      headers: {
        Cookie: `session=${sessionCookie}`,
      },
    });
    user = data.user;
  } catch {
    user = null;
  }

  if (!user) {
    redirect("/login?session=invalid");
  }

  return user;
}

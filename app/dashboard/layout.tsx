import { api } from "@/axios/axios";
import DashDrawer from "@/components/dashboard/DashDrawer";
import { ThemeProvider } from "@/context/ThemeProvider";
import { UserData, UserProvider } from "@/context/UserProvider";
import { NOINDEX_ROBOTS } from "@/lib/seo";
import { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const instant = false;

export const metadata: Metadata = {
  title: {
    default: "Dashboard",
    template: "%s | Dashboard | Frmic",
  },
  robots: NOINDEX_ROBOTS,
};

const layout = async ({ children }: { children: React.ReactNode }) => {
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

  return (
    <ThemeProvider>
      <UserProvider initialUser={user}>
        <DashDrawer>{children}</DashDrawer>
      </UserProvider>
    </ThemeProvider>
  );
};

export default layout;

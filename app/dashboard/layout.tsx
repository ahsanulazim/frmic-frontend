import DashDrawer from "@/components/dashboard/DashDrawer";
import { ThemeProvider } from "@/context/ThemeProvider";
import { UserProvider } from "@/context/UserProvider";
import { canAccessDashboard } from "@/lib/auth-role";
import { NOINDEX_ROBOTS } from "@/lib/seo";
import { requireServerUser } from "@/lib/server-auth";
import { Metadata } from "next";
import { redirect } from "next/navigation";

export const instant = false;

export const metadata: Metadata = {
  title: {
    default: "Dashboard",
    template: "%s | Dashboard | Framic",
  },
  robots: NOINDEX_ROBOTS,
};

const layout = async ({ children }: { children: React.ReactNode }) => {
  const user = await requireServerUser();

  if (!user.emailVerified) {
    redirect("/verify-email");
  }

  if (!canAccessDashboard(user.role)) {
    redirect("/my-account");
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

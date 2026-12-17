import ProtectedRoute from "@/components/auth/ProtectedRoute";
import DashDrawer from "@/components/dashboard/DashDrawer";
import { ThemeProvider } from "@/context/ThemeProvider";
import { NOINDEX_ROBOTS } from "@/lib/seo";
import { Metadata } from "next";

export const instant = false;

export const metadata: Metadata = {
  title: {
    default: "Dashboard",
    template: "%s | Dashboard | Frmic",
  },
  robots: NOINDEX_ROBOTS,
};

const layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <ProtectedRoute>
      <ThemeProvider>
        <DashDrawer>{children}</DashDrawer>
      </ThemeProvider>
    </ProtectedRoute>
  );
};

export default layout;

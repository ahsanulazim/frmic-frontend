import ProtectedRoute from "@/components/auth/ProtectedRoute";
import DashDrawer from "@/components/dashboard/DashDrawer";
import { ThemeProvider } from "@/context/ThemeProvider";

export const instant = false;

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

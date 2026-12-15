import ProtectedRoute from "@/components/auth/ProtectedRoute";
import DashDrawer from "@/components/dashboard/DashDrawer";

export const instant = false;

const layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <ProtectedRoute>
      <DashDrawer>{children}</DashDrawer>
    </ProtectedRoute>
  );
};

export default layout;

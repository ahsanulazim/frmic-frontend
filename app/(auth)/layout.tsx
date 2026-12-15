import GuestRoute from "@/components/auth/GuestRoute";

export const instant = false;

const layout = ({ children }: { children: React.ReactNode }) => {
  return <GuestRoute>{children}</GuestRoute>;
};

export default layout;

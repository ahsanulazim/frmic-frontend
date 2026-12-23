import Drawer from "@/components/layout/Drawer";

export const instant = false;

const layout = ({ children }: { children: React.ReactNode }) => {
  return <Drawer>{children}</Drawer>;
};

export default layout;

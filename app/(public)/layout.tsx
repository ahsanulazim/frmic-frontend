import Drawer from "@/components/layout/Drawer";
import MetaPixel from "@/components/analytics/MetaPixel";

export const instant = false;

const layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <>
      <MetaPixel />
      <Drawer>{children}</Drawer>
    </>
  );
};

export default layout;

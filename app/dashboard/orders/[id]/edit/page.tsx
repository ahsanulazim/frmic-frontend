import EditOrderView from "@/components/dashboard/orders/EditOrderView";

export const instant = false;

interface EditOrderPageProps {
  params: Promise<{ id: string }>;
}

const EditOrderPage = async ({ params }: EditOrderPageProps) => {
  const { id } = await params;
  return <EditOrderView orderId={id} />;
};

export default EditOrderPage;

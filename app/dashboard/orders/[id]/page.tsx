import OrderDetailsView from "@/components/dashboard/orders/OrderDetailsView";

export const instant = false;

interface OrderDetailPageProps {
  params: Promise<{ id: string }>;
}

const OrderDetailPage = async ({ params }: OrderDetailPageProps) => {
  const { id } = await params;
  return <OrderDetailsView orderId={id} />;
};

export default OrderDetailPage;

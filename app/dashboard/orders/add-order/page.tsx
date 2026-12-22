import OrderForm from "@/components/dashboard/orders/OrderForm";

export const instant = false;

const AddOrderPage = () => {
  return <OrderForm mode="create" />;
};

export default AddOrderPage;

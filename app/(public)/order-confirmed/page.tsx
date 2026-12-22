import type { Metadata } from "next";
import OrderConfirmedClient from "@/components/cart/OrderConfirmedClient";

export const metadata: Metadata = {
  title: "Order Completed",
  description: "Your order has been received and confirmed.",
};

const OrderConfirmedPage = () => {
  return <OrderConfirmedClient />;
};

export default OrderConfirmedPage;

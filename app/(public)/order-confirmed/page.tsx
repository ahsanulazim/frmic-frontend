import type { Metadata } from "next";
import OrderConfirmedClient from "@/components/cart/OrderConfirmedClient";
import { NOINDEX_ROBOTS } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Order Completed",
  description: "Your order has been received and confirmed.",
  robots: NOINDEX_ROBOTS,
};

const OrderConfirmedPage = () => {
  return <OrderConfirmedClient />;
};

export default OrderConfirmedPage;

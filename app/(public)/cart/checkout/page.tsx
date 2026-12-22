import type { Metadata } from "next";
import CheckoutPageClient from "@/components/cart/CheckoutPageClient";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your billing details and confirm your order.",
};

const CheckoutPage = () => {
  return <CheckoutPageClient />;
};

export default CheckoutPage;

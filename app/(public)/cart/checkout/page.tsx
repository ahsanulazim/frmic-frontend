import type { Metadata } from "next";
import CheckoutPageClient from "@/components/cart/CheckoutPageClient";
import { NOINDEX_ROBOTS } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your billing details and confirm your order.",
  robots: NOINDEX_ROBOTS,
};

const CheckoutPage = () => {
  return <CheckoutPageClient />;
};

export default CheckoutPage;

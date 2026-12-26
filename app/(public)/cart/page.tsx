import type { Metadata } from "next";
import CartPageClient from "@/components/cart/CartPageClient";
import { NOINDEX_ROBOTS } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Shopping Cart",
  description: "Review your selected items and proceed to checkout.",
  robots: NOINDEX_ROBOTS,
};

const CartPage = () => {
  return <CartPageClient />;
};

export default CartPage;

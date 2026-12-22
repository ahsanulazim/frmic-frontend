import type { Metadata } from "next";
import CartPageClient from "@/components/cart/CartPageClient";

export const metadata: Metadata = {
  title: "Shopping Cart",
  description: "Review your selected items and proceed to checkout.",
};

const CartPage = () => {
  return <CartPageClient />;
};

export default CartPage;

"use client";

import { useCart } from "@/context/CartProvider";
import { LuShoppingBag } from "react-icons/lu";

const CartDrawerTrigger = () => {
  const { totalItems, isHydrated } = useCart();

  return (
    <label
      htmlFor="my-drawer-1"
      className="btn btn-ghost btn-circle btn-outline relative"
      aria-label="Open shopping cart"
    >
      <LuShoppingBag className="size-5" />
      {isHydrated && totalItems > 0 && (
        <span className="badge badge-xs badge-primary bg-brand-primary border-brand-primary text-white absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full text-[11px] font-bold">
          {totalItems > 99 ? "99+" : totalItems}
        </span>
      )}
    </label>
  );
};

export default CartDrawerTrigger;

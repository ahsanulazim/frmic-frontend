"use client";

import Link from "next/link";
import { LuShoppingBag, LuTrash2 } from "react-icons/lu";
import { useCart } from "@/context/CartProvider";
import CartedItem from "./CartedItem";

const CartDrawer = () => {
  const {
    items,
    isHydrated,
    totalItems,
    subtotal,
    totalSavings,
    clearCart,
    closeCartDrawer,
  } = useCart();

  const isCartEmpty = !isHydrated || items.length === 0;

  return (
    <div className="drawer-side z-50">
      <label
        htmlFor="my-drawer-1"
        aria-label="close sidebar"
        className="drawer-overlay"
      ></label>
      <div className="flex flex-col bg-base-200 min-h-full w-80 sm:w-96 p-0">
        <header className="p-4 bg-brand-primary text-white font-bold flex items-center justify-between">
          <h2 className="flex items-center gap-2">
            <LuShoppingBag className="size-5" />
            Shopping Cart
            {isHydrated && totalItems > 0 && (
              <span className="badge badge-sm bg-white text-brand-primary border-none">
                {totalItems}
              </span>
            )}
          </h2>
          {isHydrated && items.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="btn btn-xs btn-ghost text-white/90 hover:text-white gap-1"
              title="Clear cart"
            >
              <LuTrash2 className="size-3.5" />
              Clear
            </button>
          )}
        </header>
        {isCartEmpty ? (
          <div className="text-center flex flex-col justify-center items-center flex-1 gap-3 p-6">
            <LuShoppingBag className="size-10 opacity-30" />
            <p className="font-bold">Your Cart is Empty!</p>
            <Link
              href="/shop"
              onClick={closeCartDrawer}
              className="btn btn-sm btn-brand-primary rounded-full"
            >
              Browse Shop
            </Link>
          </div>
        ) : (
          <>
            <ul className="list max-h-[calc(100dvh-195px)] flex-1 overflow-y-auto">
              {items.map((item) => (
                <CartedItem key={item.key} item={item} />
              ))}
            </ul>
            <div className="p-5 space-y-4 border-t border-t-base-300 bg-base-100">
              {totalSavings > 0 && (
                <div className="text-xs text-success font-medium flex items-center justify-between">
                  <span>Total Savings</span>
                  <span>
                    -<span className="font-hind-siliguri">৳</span>
                    {totalSavings}
                  </span>
                </div>
              )}
              <div className="font-bold flex items-center justify-between text-lg">
                <span>Estimated Total</span>
                <span className="text-brand-primary">
                  <span className="font-hind-siliguri">৳</span>
                  {subtotal}
                </span>
              </div>
              <div className="flex gap-3 items-center">
                <Link
                  href="/cart"
                  onClick={closeCartDrawer}
                  className="flex-1"
                >
                  <button
                    type="button"
                    className="btn btn-brand-primary w-full"
                  >
                    Cart
                  </button>
                </Link>
                <Link
                  href="/checkout"
                  onClick={closeCartDrawer}
                  className="flex-1"
                >
                  <button
                    type="button"
                    className="btn btn-brand-secondary w-full"
                  >
                    Checkout
                  </button>
                </Link>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CartDrawer;

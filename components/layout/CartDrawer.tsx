import { LuShoppingBag } from "react-icons/lu";
import CartedItem from "./CartedItem";
import Link from "next/link";

const CartDrawer = () => {
  const isCartEmpty: boolean = false;

  return (
    <div className="drawer-side">
      <label
        htmlFor="my-drawer-1"
        aria-label="close sidebar"
        className="drawer-overlay"
      ></label>
      <div className="flex flex-col bg-base-200 min-h-full w-80 p-0">
        <header className="p-4 bg-brand-primary text-white font-bold">
          <h2>
            <LuShoppingBag className="inline size-5" /> Shopping Cart
          </h2>
        </header>
        {isCartEmpty ? (
          <div className="text-center flex justify-center items-center flex-1">
            <p className="font-bold">Your Cart is Empty!</p>
          </div>
        ) : (
          <>
            <ul className="list max-h-[calc(100dvh-182px)] flex-1 overflow-y-auto">
              {Array.from({ length: 12 }).map((_, i) => (
                <CartedItem key={i} />
              ))}
            </ul>
            <div className="p-5 space-y-5 border-t border-t-base-300">
              <div className="font-bold flex items-center justify-between">
                <span>Estimated Total</span>
                <span>
                  <span className="font-hind-siliguri">৳</span>1000
                </span>
              </div>
              <div className="flex gap-3 items-center">
                <Link href="/cart" className="flex-1">
                  <button className="btn btn-brand-primary w-full">Cart</button>
                </Link>
                <Link href="/checkout" className="flex-1">
                  <button className="btn btn-brand-secondary w-full">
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

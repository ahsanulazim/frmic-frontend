"use client";

import Image from "next/image";
import Link from "next/link";
import { type FormEvent, useState } from "react";
import { LuMinus, LuPlus, LuShoppingBag, LuX } from "react-icons/lu";
import { toast } from "sonner";
import { useCart } from "@/context/CartProvider";

const PriceAmount = ({ amount }: { amount: number }) => (
  <>
    <span className="font-hind-siliguri">৳</span>
    {amount.toLocaleString()}
  </>
);

const CartSkeleton = () => (
  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
    <div className="lg:col-span-8 space-y-4">
      <div className="skeleton h-12 w-full rounded-xl" />
      {Array.from({ length: 3 }).map((_, idx) => (
        <div
          key={idx}
          className="flex items-center justify-between gap-4 py-5 border-b border-base-300"
        >
          <div className="flex items-center gap-4 flex-1">
            <div className="skeleton size-16 sm:size-20 rounded-xl shrink-0" />
            <div className="space-y-2 flex-1 max-w-xs">
              <div className="skeleton h-4 w-3/4" />
              <div className="skeleton h-3 w-1/2" />
            </div>
          </div>
          <div className="skeleton h-9 w-24 rounded-full hidden sm:block" />
          <div className="skeleton h-5 w-16" />
        </div>
      ))}
    </div>
    <div className="lg:col-span-4">
      <div className="rounded-2xl border border-base-300 bg-base-100 p-6 space-y-4">
        <div className="skeleton h-6 w-36" />
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-11 w-full rounded-full mt-4" />
      </div>
    </div>
  </div>
);

const CartPageClient = () => {
  const {
    items,
    isHydrated,
    totalItems,
    subtotal,
    incrementQuantity,
    decrementQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const [couponCode, setCouponCode] = useState("");
  const couponDiscount = 0;
  const total = Math.max(0, subtotal - couponDiscount);

  const handleApplyCoupon = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = couponCode.trim();
    if (!trimmed) {
      toast.error("Please enter a coupon code.");
      return;
    }
    toast.info("Coupon codes will be supported soon.");
  };

  return (
    <div className="min-h-[70vh]" data-theme="light">
      {/* Page Header Banner */}
      <section className="relative overflow-hidden bg-base-200/80 border-b border-base-300">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-35"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, color-mix(in oklab, currentColor 14%, transparent) 1px, transparent 0)",
            backgroundSize: "24px 24px",
          }}
        />
        <div className="relative max-w-360 mx-auto px-5 pb-10 pt-25 text-center">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight">
            Shopping Cart
          </h1>
          <nav
            aria-label="Breadcrumb"
            className="mt-2 flex items-center justify-center gap-2 text-xs sm:text-sm text-base-content/70"
          >
            <Link
              href="/"
              className="hover:text-brand-primary transition-colors"
            >
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-base-content font-medium">Shopping Cart</span>
          </nav>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-360 mx-auto px-5 py-8 sm:py-12">
        {!isHydrated ? (
          <CartSkeleton />
        ) : items.length === 0 ? (
          <div className="max-w-md mx-auto text-center py-16 px-6 rounded-2xl border border-base-300 bg-base-100">
            <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-base-200 text-base-content/50">
              <LuShoppingBag className="size-8" />
            </div>
            <h2 className="text-xl font-bold">Your Shopping Cart is Empty</h2>
            <p className="mt-2 text-sm text-base-content/70">
              Looks like you haven&apos;t added any frames or items to your cart
              yet.
            </p>
            <Link
              href="/frames"
              className="btn btn-brand-primary rounded-full px-8 mt-6"
            >
              Browse Shop
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Cart Items Table */}
            <div className="lg:col-span-8">
              {/* Desktop Header Bar */}
              <div className="hidden md:grid md:grid-cols-12 items-center gap-4 px-5 py-3.5 rounded-xl bg-brand-secondary text-black font-semibold text-sm">
                <div className="col-span-6 pl-9">Product</div>
                <div className="col-span-2 text-center">Price</div>
                <div className="col-span-2 text-center">Quantity</div>
                <div className="col-span-2 text-right">Subtotal</div>
              </div>

              {/* Cart Rows */}
              <div className="divide-y divide-base-300">
                {items.map((item) => {
                  const variantEntries = Object.entries(
                    item.variantOptions ?? {},
                  );
                  const productHref = `/frames/${item.categorySlug}/${item.slug}`;
                  const lineSubtotal = item.unitPrice * item.quantity;
                  const isAtMaxStock =
                    item.maxStock !== null && item.quantity >= item.maxStock;

                  return (
                    <div
                      key={item.key}
                      className="py-5 px-1 sm:px-3 grid grid-cols-1 md:grid-cols-12 items-center gap-4"
                    >
                      {/* Product Info */}
                      <div className="md:col-span-6 flex items-center gap-3 sm:gap-4 min-w-0">
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.key)}
                          className="btn btn-ghost btn-xs btn-circle text-base-content/60 hover:text-error hover:bg-error/10 shrink-0"
                          aria-label={`Remove ${item.title}`}
                          title="Remove item"
                        >
                          <LuX className="size-4" />
                        </button>

                        <Link
                          href={productHref}
                          className="size-16 sm:size-20 rounded-xl bg-base-200 border border-base-300 overflow-hidden shrink-0 block"
                        >
                          <Image
                            src={item.image || "/product/Botanical-Art.png"}
                            alt={item.title}
                            width={80}
                            height={80}
                            unoptimized
                            className="size-full object-cover"
                          />
                        </Link>

                        <div className="min-w-0 flex-1">
                          <Link
                            href={productHref}
                            className="font-semibold text-sm sm:text-base line-clamp-2 hover:text-brand-primary transition-colors"
                          >
                            {item.title}
                          </Link>
                          <p className="text-xs text-base-content/60 mt-1 line-clamp-1">
                            {item.category}
                            {variantEntries.length > 0 &&
                              ` • ${variantEntries
                                .map(([k, v]) => `${k}: ${v}`)
                                .join(", ")}`}
                          </p>
                        </div>
                      </div>

                      {/* Mobile Controls Row / Desktop Columns */}
                      <div className="flex items-center justify-between pl-9 md:pl-0 md:contents">
                        {/* Price */}
                        <div className="md:col-span-2 md:text-center">
                          <span className="md:hidden text-xs text-base-content/60 block">
                            Price
                          </span>
                          <div className="font-medium text-sm sm:text-base">
                            <PriceAmount amount={item.unitPrice} />
                          </div>
                          {item.regularPrice > item.unitPrice && (
                            <div className="text-xs line-through text-base-content/45">
                              <PriceAmount amount={item.regularPrice} />
                            </div>
                          )}
                        </div>

                        {/* Quantity Stepper */}
                        <div className="md:col-span-2 flex md:justify-center">
                          <div className="inline-flex items-center rounded-full border border-base-300 bg-base-100 h-9 px-1">
                            <button
                              type="button"
                              onClick={() => decrementQuantity(item.key)}
                              className="btn btn-ghost btn-xs btn-circle"
                              aria-label={`Decrease quantity of ${item.title}`}
                            >
                              <LuMinus className="size-3.5" />
                            </button>
                            <span className="min-w-8 text-center text-sm font-semibold select-none">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => incrementQuantity(item.key)}
                              disabled={isAtMaxStock}
                              className="btn btn-ghost btn-xs btn-circle disabled:opacity-35"
                              aria-label={`Increase quantity of ${item.title}`}
                            >
                              <LuPlus className="size-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Line Subtotal */}
                        <div className="md:col-span-2 text-right">
                          <span className="md:hidden text-xs text-base-content/60 block">
                            Subtotal
                          </span>
                          <span className="font-semibold text-sm sm:text-base">
                            <PriceAmount amount={lineSubtotal} />
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Coupon & Clear Cart Bar */}
              <div className="mt-4 pt-6 border-t border-base-300 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <form
                  onSubmit={handleApplyCoupon}
                  className="flex flex-col xs:flex-row items-stretch xs:items-center gap-3"
                >
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="Coupon Code"
                    aria-label="Coupon Code"
                    className="input input-bordered rounded-full w-full xs:w-56 focus:outline-none focus:border-brand-primary"
                  />
                  <button
                    type="submit"
                    className="btn btn-brand-primary rounded-full px-6"
                  >
                    Apply Coupon
                  </button>
                </form>

                <button
                  type="button"
                  onClick={clearCart}
                  className="text-sm font-medium underline underline-offset-4 text-base-content/80 hover:text-error transition-colors self-start sm:self-center cursor-pointer"
                >
                  Clear Shopping Cart
                </button>
              </div>
            </div>

            {/* Right: Order Summary Card */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24">
              <div className="rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm">
                <h2 className="text-lg font-bold pb-4 border-b border-base-300">
                  Order Summary
                </h2>

                <div className="space-y-3.5 py-5 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-base-content/70">Items</span>
                    <span className="font-medium">{totalItems}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-base-content/70">Sub Total</span>
                    <span className="font-medium">
                      <PriceAmount amount={subtotal} />
                    </span>
                  </div>

                  {couponDiscount > 0 && (
                    <div className="flex items-center justify-between text-success">
                      <span>Coupon Discount</span>
                      <span className="font-medium">
                        -<PriceAmount amount={couponDiscount} />
                      </span>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-base-300 flex items-center justify-between font-bold text-base">
                  <span>Total</span>
                  <span className="text-lg">
                    <PriceAmount amount={total} />
                  </span>
                </div>

                <Link
                  href="/cart/checkout"
                  className="btn btn-brand-primary w-full rounded-full mt-6"
                >
                  Proceed to Checkout
                </Link>
              </div>
            </aside>
          </div>
        )}
      </section>
    </div>
  );
};

export default CartPageClient;

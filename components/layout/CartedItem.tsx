"use client";

import Image from "next/image";
import Link from "next/link";
import { LuTrash2 } from "react-icons/lu";
import { type CartItem, useCart } from "@/context/CartProvider";

interface CartedItemProps {
  item: CartItem;
}

const CartedItem = ({ item }: CartedItemProps) => {
  const { incrementQuantity, decrementQuantity, removeFromCart, closeCartDrawer } =
    useCart();

  const variantEntries = Object.entries(item.variantOptions ?? {});
  const productHref = `/frames/${item.categorySlug}/${item.slug}`;

  return (
    <li className="list-row items-center">
      <div className="p-0">
        <Link href={productHref} onClick={closeCartDrawer}>
          <Image
            width={60}
            height={60}
            unoptimized
            className="aspect-square object-cover rounded-box"
            src={item.image || "/product/Botanical-Art.png"}
            alt={item.title}
          />
        </Link>
      </div>
      <div className="p-0 grid-cols-1 space-y-1">
        <Link
          href={productHref}
          onClick={closeCartDrawer}
          className="hover:text-brand-primary transition-colors"
        >
          <h2 className="card-title text-sm line-clamp-2">{item.title}</h2>
        </Link>
        {variantEntries.length > 0 && (
          <p className="text-xs opacity-70 line-clamp-1">
            {variantEntries.map(([k, v]) => `${k}: ${v}`).join(" • ")}
          </p>
        )}
        <div className="join border border-base-300 rounded-box bg-base-100">
          <button
            type="button"
            onClick={() => decrementQuantity(item.key)}
            className="btn btn-xs btn-ghost join-item"
            aria-label="Decrease quantity"
          >
            -
          </button>
          <span className="px-3 py-1 flex items-center font-semibold text-xs">
            {item.quantity}
          </span>
          <button
            type="button"
            onClick={() => incrementQuantity(item.key)}
            disabled={item.maxStock !== null && item.quantity >= item.maxStock}
            className="btn btn-xs btn-ghost join-item disabled:opacity-40"
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>
      </div>
      <div className="flex flex-col justify-between items-end gap-2 self-stretch">
        <button
          type="button"
          onClick={() => removeFromCart(item.key)}
          className="btn btn-xs btn-square btn-error btn-soft"
          aria-label={`Remove ${item.title}`}
        >
          <LuTrash2 />
        </button>
        <span className="font-bold text-sm">
          <span className="font-hind-siliguri">৳</span>
          {item.unitPrice * item.quantity}
        </span>
      </div>
    </li>
  );
};

export default CartedItem;

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import { toast } from "sonner";
import { trackMetaEvent } from "@/lib/metaPixel";

export interface CartItemInput {
  productId: string;
  slug: string;
  category: string;
  categorySlug: string;
  title: string;
  image: string;
  sku?: string;
  variantId?: string;
  variantOptions?: Record<string, string>;
  unitPrice: number;
  regularPrice: number;
  maxStock: number | null;
  freeShipping?: boolean;
  weightGrams?: number;
}

export interface CartItem extends CartItemInput {
  key: string;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  isHydrated: boolean;
  totalItems: number;
  distinctItems: number;
  subtotal: number;
  regularSubtotal: number;
  totalSavings: number;
  hasFreeShipping: boolean;
  addToCart: (item: CartItemInput, quantity?: number) => boolean;
  updateQuantity: (key: string, quantity: number) => void;
  incrementQuantity: (key: string) => void;
  decrementQuantity: (key: string) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  getItemQuantity: (productId: string, variantId?: string) => number;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
}

const CART_STORAGE_KEY = "framic_cart_v1";
const CART_CHANGE_EVENT = "framic-cart-change";

const buildCartKey = (productId: string, variantId?: string) =>
  `${productId}::${variantId || "default"}`;

const subscribeToCart = (callback: () => void) => {
  window.addEventListener("storage", callback);
  window.addEventListener(CART_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CART_CHANGE_EVENT, callback);
  };
};

const getCartSnapshot = (): string => {
  try {
    return window.localStorage.getItem(CART_STORAGE_KEY) || "[]";
  } catch {
    return "[]";
  }
};

const getServerCartSnapshot = (): string => "[]";

const writeCartItems = (nextItems: CartItem[]) => {
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(nextItems));
    window.dispatchEvent(new Event(CART_CHANGE_EVENT));
  } catch {
    // Ignore storage quota errors
  }
};

const parseCartItems = (raw: string): CartItem[] => {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) =>
        item &&
        typeof item.key === "string" &&
        typeof item.productId === "string" &&
        typeof item.quantity === "number" &&
        item.quantity > 0,
    );
  } catch {
    return [];
  }
};

const CartContext = createContext<CartContextValue | null>(null);

export const CartProvider = ({ children }: { children: React.ReactNode }) => {
  const rawCart = useSyncExternalStore(
    subscribeToCart,
    getCartSnapshot,
    getServerCartSnapshot,
  );
  const isHydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const items = useMemo(() => parseCartItems(rawCart), [rawCart]);

  const openCartDrawer = useCallback(() => {
    const checkbox = document.getElementById(
      "my-drawer-1",
    ) as HTMLInputElement | null;
    if (checkbox) checkbox.checked = true;
  }, []);

  const closeCartDrawer = useCallback(() => {
    const checkbox = document.getElementById(
      "my-drawer-1",
    ) as HTMLInputElement | null;
    if (checkbox) checkbox.checked = false;
  }, []);

  const addToCart = useCallback(
    (input: CartItemInput, quantity = 1): boolean => {
      const safeQty = Math.max(1, Math.floor(quantity));
      if (input.maxStock !== null && input.maxStock <= 0) {
        toast.error("This product is currently out of stock.");
        return false;
      }

      const currentItems = parseCartItems(getCartSnapshot());
      const key = buildCartKey(input.productId, input.variantId);
      const existingIndex = currentItems.findIndex((i) => i.key === key);

      if (existingIndex !== -1) {
        const existing = currentItems[existingIndex];
        const desiredQty = existing.quantity + safeQty;
        const finalQty =
          input.maxStock !== null
            ? Math.min(desiredQty, input.maxStock)
            : desiredQty;

        if (finalQty <= existing.quantity && input.maxStock !== null) {
          toast.warning(
            `Maximum available stock (${input.maxStock}) already in cart.`,
          );
          return false;
        }

        const updated = [...currentItems];
        updated[existingIndex] = {
          ...existing,
          ...input,
          key,
          quantity: finalQty,
        };
        writeCartItems(updated);

        if (finalQty < desiredQty) {
          toast.warning(
            `Added to cart (capped at available stock: ${input.maxStock}).`,
          );
        } else {
          toast.success(`Added "${input.title}" to cart.`);
        }
        const addedQty = Math.max(1, finalQty - existing.quantity);
        trackMetaEvent("AddToCart", {
          content_type: "product",
          content_ids: [input.productId],
          content_name: input.title,
          content_category: input.category,
          currency: "BDT",
          value: input.unitPrice * addedQty,
          num_items: addedQty,
          contents: [
            {
              id: input.productId,
              quantity: addedQty,
              item_price: input.unitPrice,
            },
          ],
        });
        return true;
      }

      const initialQty =
        input.maxStock !== null ? Math.min(safeQty, input.maxStock) : safeQty;
      writeCartItems([
        ...currentItems,
        { ...input, key, quantity: initialQty },
      ]);

      if (initialQty < safeQty) {
        toast.warning(
          `Added to cart (capped at available stock: ${input.maxStock}).`,
        );
      } else {
        toast.success(`Added "${input.title}" to cart.`);
      }
      trackMetaEvent("AddToCart", {
        content_type: "product",
        content_ids: [input.productId],
        content_name: input.title,
        content_category: input.category,
        currency: "BDT",
        value: input.unitPrice * initialQty,
        num_items: initialQty,
        contents: [
          {
            id: input.productId,
            quantity: initialQty,
            item_price: input.unitPrice,
          },
        ],
      });
      return true;
    },
    [],
  );

  const updateQuantity = useCallback((key: string, quantity: number) => {
    const safeQty = Math.floor(quantity);
    const currentItems = parseCartItems(getCartSnapshot());

    if (safeQty <= 0) {
      writeCartItems(currentItems.filter((item) => item.key !== key));
      return;
    }

    const updated = currentItems.map((item) => {
      if (item.key !== key) return item;
      const clampedQty =
        item.maxStock !== null ? Math.min(safeQty, item.maxStock) : safeQty;
      if (item.maxStock !== null && safeQty > item.maxStock) {
        toast.warning(`Only ${item.maxStock} available in stock.`);
      }
      return { ...item, quantity: clampedQty };
    });
    writeCartItems(updated);
  }, []);

  const incrementQuantity = useCallback((key: string) => {
    const currentItems = parseCartItems(getCartSnapshot());
    const updated = currentItems.map((item) => {
      if (item.key !== key) return item;
      if (item.maxStock !== null && item.quantity >= item.maxStock) {
        toast.warning(`Only ${item.maxStock} available in stock.`);
        return item;
      }
      return { ...item, quantity: item.quantity + 1 };
    });
    writeCartItems(updated);
  }, []);

  const decrementQuantity = useCallback((key: string) => {
    const currentItems = parseCartItems(getCartSnapshot());
    const updated = currentItems.flatMap((item) => {
      if (item.key !== key) return [item];
      if (item.quantity <= 1) return [];
      return [{ ...item, quantity: item.quantity - 1 }];
    });
    writeCartItems(updated);
  }, []);

  const removeFromCart = useCallback((key: string) => {
    const currentItems = parseCartItems(getCartSnapshot());
    writeCartItems(currentItems.filter((item) => item.key !== key));
    toast.info("Item removed from cart.");
  }, []);

  const clearCart = useCallback(() => {
    writeCartItems([]);
  }, []);

  const getItemQuantity = useCallback(
    (productId: string, variantId?: string) => {
      const key = buildCartKey(productId, variantId);
      return items.find((i) => i.key === key)?.quantity ?? 0;
    },
    [items],
  );

  const totals = useMemo(() => {
    let totalItems = 0;
    let subtotal = 0;
    let regularSubtotal = 0;

    for (const item of items) {
      totalItems += item.quantity;
      subtotal += item.unitPrice * item.quantity;
      regularSubtotal += item.regularPrice * item.quantity;
    }

    return {
      totalItems,
      distinctItems: items.length,
      subtotal,
      regularSubtotal,
      totalSavings: Math.max(0, regularSubtotal - subtotal),
      hasFreeShipping: items.length > 0 && items.every((i) => i.freeShipping),
    };
  }, [items]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      isHydrated,
      ...totals,
      addToCart,
      updateQuantity,
      incrementQuantity,
      decrementQuantity,
      removeFromCart,
      clearCart,
      getItemQuantity,
      openCartDrawer,
      closeCartDrawer,
    }),
    [
      items,
      isHydrated,
      totals,
      addToCart,
      updateQuantity,
      incrementQuantity,
      decrementQuantity,
      removeFromCart,
      clearCart,
      getItemQuantity,
      openCartDrawer,
      closeCartDrawer,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
};

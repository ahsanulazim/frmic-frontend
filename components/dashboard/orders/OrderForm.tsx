"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LuArrowLeft,
  LuImage,
  LuLayoutDashboard,
  LuMinus,
  LuPlus,
  LuSearch,
  LuTrash2,
  LuUserCheck,
  LuX,
} from "react-icons/lu";
import { toast } from "sonner";
import {
  adminCreateOrder,
  adminUpdateOrder,
  type AdminOrderPayload,
  type DashboardOrder,
  type OrderStatus,
  type PaymentStatus,
} from "@/api/orders";
import { getAllProducts, type DashboardProduct } from "@/api/products";
import {
  computeShippingFee,
  getPublicShippingConfig,
} from "@/api/shipping";
import { getAllUsers, type DashboardUser } from "@/api/users";
import {
  BANGLADESH_DISTRICTS,
  DISTRICT_NAMES,
} from "@/lib/bangladesh-locations";

interface OrderFormProps {
  mode: "create" | "edit";
  initialOrder?: DashboardOrder;
}

interface FormOrderItem {
  key: string;
  productId: string;
  variantId?: string;
  title: string;
  sku?: string;
  image?: string;
  variantOptions?: Record<string, string>;
  unitPrice: number;
  quantity: number;
  maxStock?: number;
  freeShipping?: boolean;
  weightGrams?: number;
}

const getItemKey = (productId: string, variantId?: string) =>
  `${productId}:${variantId || ""}`;

const getProductPrimaryImage = (product: DashboardProduct) => {
  if (!product.images?.length) return "";
  return (
    product.images.find((img) => img.isPrimary)?.url ||
    product.images[0]?.url ||
    ""
  );
};

const getEffectivePrice = (
  regularPrice: number,
  salePrice?: number | null,
) => {
  if (typeof salePrice === "number" && salePrice >= 0) {
    return salePrice;
  }
  return regularPrice;
};

const OrderForm = ({ mode, initialOrder }: OrderFormProps) => {
  const router = useRouter();
  const queryClient = useQueryClient();

  // Customer state
  const [userId, setUserId] = useState<string>(initialOrder?.userId || "");
  const [fullName, setFullName] = useState(
    initialOrder?.customer.fullName || "",
  );
  const [companyName, setCompanyName] = useState(
    initialOrder?.customer.companyName || "",
  );
  const [email, setEmail] = useState(initialOrder?.customer.email || "");
  const [phone, setPhone] = useState(initialOrder?.customer.phone || "");

  // Customer lookup
  const [customerSearch, setCustomerSearch] = useState("");
  const [debouncedCustomerSearch, setDebouncedCustomerSearch] = useState("");

  useEffect(() => {
    const t = setTimeout(
      () => setDebouncedCustomerSearch(customerSearch.trim()),
      300,
    );
    return () => clearTimeout(t);
  }, [customerSearch]);

  const { data: customerResults, isFetching: isSearchingCustomers } = useQuery({
    queryKey: ["order-form-customers", debouncedCustomerSearch],
    queryFn: () =>
      getAllUsers({ page: 1, limit: 6, search: debouncedCustomerSearch }),
    enabled: debouncedCustomerSearch.length >= 2,
  });

  // Address state
  const [shippingCountry, setShippingCountry] = useState(
    initialOrder?.shippingAddress.country || "Bangladesh",
  );
  const [shippingAddress, setShippingAddress] = useState(
    initialOrder?.shippingAddress.address || "",
  );
  const [shippingDistrict, setShippingDistrict] = useState(
    initialOrder?.shippingAddress.district || "",
  );
  const [shippingThana, setShippingThana] = useState(
    initialOrder?.shippingAddress.thana || "",
  );

  const [deliveryAddressType, setDeliveryAddressType] = useState<
    "same" | "different"
  >(initialOrder?.deliveryAddressType || "same");

  const [billingCountry, setBillingCountry] = useState(
    initialOrder?.billingAddress?.country || "Bangladesh",
  );
  const [billingAddress, setBillingAddress] = useState(
    initialOrder?.billingAddress?.address || "",
  );
  const [billingDistrict, setBillingDistrict] = useState(
    initialOrder?.billingAddress?.district || "",
  );
  const [billingThana, setBillingThana] = useState(
    initialOrder?.billingAddress?.thana || "",
  );

  const shippingThanas = useMemo(
    () => (shippingDistrict ? BANGLADESH_DISTRICTS[shippingDistrict] ?? [] : []),
    [shippingDistrict],
  );
  const billingThanas = useMemo(
    () => (billingDistrict ? BANGLADESH_DISTRICTS[billingDistrict] ?? [] : []),
    [billingDistrict],
  );

  // Order items state
  const [items, setItems] = useState<FormOrderItem[]>(() =>
    initialOrder
      ? initialOrder.items.map((item) => ({
          key: getItemKey(item.productId, item.variantId),
          productId: item.productId,
          variantId: item.variantId,
          title: item.title,
          sku: item.sku,
          image: item.image,
          variantOptions: item.variantOptions,
          unitPrice: item.unitPrice,
          quantity: item.quantity,
        }))
      : [],
  );

  // Product picker state
  const [productSearch, setProductSearch] = useState("");
  const [debouncedProductSearch, setDebouncedProductSearch] = useState("");
  const [variantPickerProduct, setVariantPickerProduct] =
    useState<DashboardProduct | null>(null);

  useEffect(() => {
    const t = setTimeout(
      () => setDebouncedProductSearch(productSearch.trim()),
      300,
    );
    return () => clearTimeout(t);
  }, [productSearch]);

  const { data: productResults, isFetching: isSearchingProducts } = useQuery({
    queryKey: ["order-form-products", debouncedProductSearch],
    queryFn: () =>
      getAllProducts({
        page: 1,
        limit: 8,
        search: debouncedProductSearch,
        status: "published",
      }),
    enabled: debouncedProductSearch.length >= 1,
  });

  // Pricing & status state
  const [orderStatus, setOrderStatus] = useState<OrderStatus>(
    initialOrder?.orderStatus || "order_placed",
  );
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(
    initialOrder?.paymentStatus || "unpaid",
  );
  const [shippingFee, setShippingFee] = useState<number>(
    initialOrder?.shippingFee ?? 0,
  );
  const [shippingFeeManual, setShippingFeeManual] = useState(
    mode === "edit",
  );

  const { data: shippingConfig } = useQuery({
    queryKey: ["public-shipping-config"],
    queryFn: getPublicShippingConfig,
    staleTime: 60_000,
  });

  const calculatedShippingFee = useMemo(() => {
    if (!shippingConfig || !shippingDistrict || items.length === 0) {
      return null;
    }
    return computeShippingFee({
      district: shippingDistrict,
      items: items.map((item) => ({
        quantity: item.quantity,
        freeShipping: item.freeShipping,
        weightGrams: item.weightGrams,
      })),
      zones: shippingConfig.zones,
      settings: shippingConfig.settings,
    }).shippingFee;
  }, [shippingConfig, shippingDistrict, items]);

  useEffect(() => {
    if (
      mode === "create" &&
      !shippingFeeManual &&
      calculatedShippingFee !== null
    ) {
      setShippingFee(calculatedShippingFee);
    }
  }, [mode, shippingFeeManual, calculatedShippingFee]);
  const [couponDiscount, setCouponDiscount] = useState<number>(
    initialOrder?.couponDiscount ?? 0,
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [items],
  );
  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );
  const grandTotal = useMemo(
    () => Math.max(0, subtotal + (shippingFee || 0) - (couponDiscount || 0)),
    [subtotal, shippingFee, couponDiscount],
  );

  const selectCustomer = (user: DashboardUser) => {
    setUserId(user._id);
    setFullName(user.name || "");
    setEmail(user.email || "");
    setPhone(user.phone || "");
    setCustomerSearch("");
    toast.success(`Linked customer: ${user.name}`);
  };

  const addItemToOrder = (
    product: DashboardProduct,
    variant?: NonNullable<DashboardProduct["variants"]>[number] & {
      _id?: string;
    },
  ) => {
    const variantId = variant?._id;
    const key = getItemKey(product._id, variantId);
    const maxStock =
      product.trackQuantity === false
        ? undefined
        : variant
          ? variant.stock
          : product.stock;

    if (typeof maxStock === "number" && maxStock <= 0) {
      toast.error(`"${product.title}" is out of stock.`);
      return;
    }

    const existing = items.find((i) => i.key === key);
    if (existing) {
      if (typeof maxStock === "number" && existing.quantity + 1 > maxStock) {
        toast.error(`Only ${maxStock} unit(s) available in stock.`);
        return;
      }
      setItems((prev) =>
        prev.map((i) =>
          i.key === key ? { ...i, quantity: i.quantity + 1, maxStock } : i,
        ),
      );
    } else {
      const unitPrice = variant
        ? getEffectivePrice(variant.regularPrice, variant.salePrice)
        : getEffectivePrice(product.regularPrice, product.salePrice);

      setItems((prev) => [
        ...prev,
        {
          key,
          productId: product._id,
          variantId,
          title: product.title,
          sku: variant?.sku || product.sku || "",
          image: variant?.image || getProductPrimaryImage(product),
          variantOptions: variant?.options as
            | Record<string, string>
            | undefined,
          unitPrice,
          quantity: 1,
          maxStock,
          freeShipping: Boolean(product.freeShipping),
          weightGrams: product.weightGrams ?? 0,
        },
      ]);
    }

    setVariantPickerProduct(null);
    setProductSearch("");
  };

  const handleSelectProduct = (product: DashboardProduct) => {
    if (product.hasVariants && product.variants?.length) {
      setVariantPickerProduct(product);
      return;
    }
    addItemToOrder(product);
  };

  const updateItemQuantity = (key: string, nextQty: number) => {
    if (nextQty < 1) return;
    setItems((prev) =>
      prev.map((item) => {
        if (item.key !== key) return item;
        if (typeof item.maxStock === "number" && nextQty > item.maxStock) {
          toast.error(`Only ${item.maxStock} unit(s) available in stock.`);
          return { ...item, quantity: item.maxStock };
        }
        return { ...item, quantity: nextQty };
      }),
    );
  };

  const removeItem = (key: string) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  };

  const mutation = useMutation({
    mutationFn: async (payload: AdminOrderPayload) => {
      if (mode === "edit" && initialOrder) {
        return adminUpdateOrder(initialOrder._id, payload);
      }
      return adminCreateOrder(payload);
    },
    onSuccess: (res) => {
      toast.success(
        res.message ||
          (mode === "edit" ? "Order updated" : "Order created successfully"),
      );
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      if (mode === "edit" && initialOrder) {
        queryClient.invalidateQueries({
          queryKey: ["order", initialOrder._id],
        });
        router.push(`/dashboard/orders/${initialOrder._id}`);
      } else if (res.order?._id) {
        router.push(`/dashboard/orders/${res.order._id}`);
      } else {
        router.push("/dashboard/orders");
      }
    },
    onError: (err: any) => {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to save order";
      toast.error(message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!fullName.trim() || !phone.trim()) {
      toast.error("Customer full name and phone are required.");
      return;
    }
    if (!shippingAddress.trim() || !shippingDistrict.trim()) {
      toast.error("Shipping address and district are required.");
      return;
    }
    if (
      deliveryAddressType === "different" &&
      (!billingAddress.trim() || !billingDistrict.trim())
    ) {
      toast.error("Billing address and district are required.");
      return;
    }
    if (items.length === 0) {
      toast.error("Please add at least one product to the order.");
      return;
    }

    const payload: AdminOrderPayload = {
      userId: userId || undefined,
      customer: {
        fullName: fullName.trim(),
        companyName: companyName.trim() || undefined,
        email: email.trim() || undefined,
        phone: phone.trim(),
      },
      shippingAddress: {
        country: shippingCountry.trim() || "Bangladesh",
        address: shippingAddress.trim(),
        district: shippingDistrict.trim(),
        thana: shippingThana.trim() || "",
      },
      billingAddress:
        deliveryAddressType === "different"
          ? {
              country: billingCountry.trim() || "Bangladesh",
              address: billingAddress.trim(),
              district: billingDistrict.trim(),
              thana: billingThana.trim() || "",
            }
          : undefined,
      deliveryAddressType,
      items: items.map((item) => ({
        productId: item.productId,
        variantId: item.variantId,
        quantity: item.quantity,
      })),
      orderStatus,
      paymentStatus,
      shippingFee: Math.max(0, Number(shippingFee) || 0),
      couponDiscount: Math.max(0, Number(couponDiscount) || 0),
    };

    mutation.mutate(payload);
  };

  const backHref =
    mode === "edit" && initialOrder
      ? `/dashboard/orders/${initialOrder._id}`
      : "/dashboard/orders";

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="breadcrumbs text-sm">
            <ul>
              <li>
                <Link href="/dashboard">
                  <LuLayoutDashboard />
                </Link>
              </li>
              <li>
                <Link href="/dashboard/orders">Orders</Link>
              </li>
              {mode === "edit" && initialOrder ? (
                <li>
                  <Link href={`/dashboard/orders/${initialOrder._id}`}>
                    {initialOrder.orderNumber}
                  </Link>
                </li>
              ) : null}
              <li>{mode === "edit" ? "Edit Order" : "Add Order"}</li>
            </ul>
          </div>
          <h1 className="text-3xl font-bold">
            {mode === "edit"
              ? `Edit Order ${initialOrder?.orderNumber || ""}`
              : "Create Manual Order"}
          </h1>
          <p className="text-xs opacity-70">
            {mode === "edit"
              ? "Add or remove products, update quantities, addresses, and pricing"
              : "Create a new order on behalf of a customer"}
          </p>
        </div>
        <Link href={backHref} className="btn btn-ghost btn-sm rounded-full">
          <LuArrowLeft /> Back
        </Link>
      </header>

      <div className="grid lg:grid-cols-3 gap-5 items-start">
        {/* Left 2 Columns */}
        <div className="lg:col-span-2 space-y-5">
          {/* Customer Info */}
          <section className="bg-base-100 p-5 rounded-box space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-bold text-lg">Customer Information</h2>
              {userId ? (
                <div className="badge badge-primary gap-1.5 py-3">
                  <LuUserCheck /> Linked Account
                  <button
                    type="button"
                    onClick={() => setUserId("")}
                    aria-label="Unlink customer account"
                    className="hover:opacity-70"
                  >
                    <LuX />
                  </button>
                </div>
              ) : null}
            </div>

            {/* Existing Customer Search */}
            <div className="relative">
              <label className="input rounded-full w-full">
                <LuSearch className="opacity-50" />
                <input
                  type="search"
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  placeholder="Search existing customer by name, email or phone (optional)..."
                />
                {isSearchingCustomers ? (
                  <span className="loading loading-spinner loading-xs" />
                ) : null}
              </label>

              {debouncedCustomerSearch.length >= 2 &&
              customerResults?.users?.length ? (
                <div className="mt-2 border border-base-300 rounded-box bg-base-100 divide-y divide-base-200 max-h-52 overflow-y-auto">
                  {customerResults.users.map((u) => (
                    <button
                      key={u._id}
                      type="button"
                      onClick={() => selectCustomer(u)}
                      className="w-full text-left px-4 py-2.5 hover:bg-base-200 flex items-center justify-between gap-3 text-sm"
                    >
                      <div>
                        <div className="font-medium">{u.name}</div>
                        <div className="text-xs opacity-60">
                          {u.email} {u.phone ? `• ${u.phone}` : ""}
                        </div>
                      </div>
                      <span className="badge badge-sm badge-ghost">Select</span>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <label className="form-control w-full">
                <span className="label-text text-xs font-medium mb-1 block">
                  Full Name <span className="text-error">*</span>
                </span>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Customer full name"
                  className="input input-bordered w-full rounded-full"
                />
              </label>
              <label className="form-control w-full">
                <span className="label-text text-xs font-medium mb-1 block">
                  Phone <span className="text-error">*</span>
                </span>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="input input-bordered w-full rounded-full"
                />
              </label>
              <label className="form-control w-full">
                <span className="label-text text-xs font-medium mb-1 block">
                  Email (Optional)
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="customer@example.com"
                  className="input input-bordered w-full rounded-full"
                />
              </label>
              <label className="form-control w-full">
                <span className="label-text text-xs font-medium mb-1 block">
                  Company Name (Optional)
                </span>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Company name"
                  className="input input-bordered w-full rounded-full"
                />
              </label>
            </div>
          </section>

          {/* Products & Items */}
          <section className="bg-base-100 p-5 rounded-box space-y-4">
            <h2 className="font-bold text-lg">Order Products</h2>

            {/* Product Search */}
            <div className="space-y-2">
              <label className="input rounded-full w-full">
                <LuSearch className="opacity-50" />
                <input
                  type="search"
                  value={productSearch}
                  onChange={(e) => {
                    setProductSearch(e.target.value);
                    setVariantPickerProduct(null);
                  }}
                  placeholder="Search products by title or SKU to add..."
                />
                {isSearchingProducts ? (
                  <span className="loading loading-spinner loading-xs" />
                ) : null}
              </label>

              {debouncedProductSearch.length >= 1 &&
              productResults?.products?.length &&
              !variantPickerProduct ? (
                <div className="border border-base-300 rounded-box bg-base-100 divide-y divide-base-200 max-h-64 overflow-y-auto">
                  {productResults.products.map((product) => {
                    const img = getProductPrimaryImage(product);
                    const price = getEffectivePrice(
                      product.regularPrice,
                      product.salePrice,
                    );
                    return (
                      <button
                        key={product._id}
                        type="button"
                        onClick={() => handleSelectProduct(product)}
                        className="w-full text-left px-4 py-2.5 hover:bg-base-200 flex items-center justify-between gap-3 text-sm"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {img ? (
                            <img
                              src={img}
                              alt={product.title}
                              className="h-10 w-10 rounded-lg object-cover shrink-0 bg-base-200"
                            />
                          ) : (
                            <div className="h-10 w-10 rounded-lg bg-base-200 flex items-center justify-center shrink-0 opacity-40">
                              <LuImage />
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="font-medium truncate">
                              {product.title}
                            </div>
                            <div className="text-xs opacity-60">
                              {product.sku ? `SKU: ${product.sku} • ` : ""}
                              {product.hasVariants
                                ? `${product.variants?.length || 0} variants`
                                : product.trackQuantity === false
                                  ? "Untracked stock"
                                  : `Stock: ${product.stock ?? 0}`}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {!product.hasVariants ? (
                            <span className="font-semibold">
                              <span className="font-hind-siliguri">৳</span>
                              {price.toLocaleString()}
                            </span>
                          ) : null}
                          <span className="badge badge-sm badge-primary">
                            {product.hasVariants ? "Choose Variant" : "Add"}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : null}

              {/* Variant Picker when a variant product is selected */}
              {variantPickerProduct ? (
                <div className="border border-primary/40 rounded-box p-4 space-y-3 bg-base-200/40">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-semibold text-sm">
                      Select variant for &ldquo;{variantPickerProduct.title}
                      &rdquo;
                    </div>
                    <button
                      type="button"
                      className="btn btn-ghost btn-xs rounded-full"
                      onClick={() => setVariantPickerProduct(null)}
                    >
                      <LuX /> Cancel
                    </button>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {(variantPickerProduct.variants || [])
                      .filter((v) => v.isActive !== false)
                      .map((v, vIdx) => {
                        const variant = v as NonNullable<
                          DashboardProduct["variants"]
                        >[number] & { _id?: string };
                        const opts = variant.options
                          ? Object.entries(variant.options)
                              .map(([k, val]) => `${k}: ${val}`)
                              .join(", ")
                          : variant.sku || "Default";
                        const vPrice = getEffectivePrice(
                          variant.regularPrice,
                          variant.salePrice,
                        );
                        const outOfStock =
                          variantPickerProduct.trackQuantity !== false &&
                          typeof variant.stock === "number" &&
                          variant.stock <= 0;

                        return (
                          <button
                            key={variant._id || variant.sku || vIdx}
                            type="button"
                            disabled={outOfStock}
                            onClick={() =>
                              addItemToOrder(variantPickerProduct, variant)
                            }
                            className="btn btn-sm justify-between h-auto py-2 text-left bg-base-100"
                          >
                            <div className="min-w-0">
                              <div className="font-medium truncate">{opts}</div>
                              <div className="text-[11px] opacity-60">
                                {variantPickerProduct.trackQuantity === false ||
                                typeof variant.stock !== "number"
                                  ? "In stock"
                                  : `Stock: ${variant.stock}`}
                              </div>
                            </div>
                            <span className="font-semibold shrink-0">
                              <span className="font-hind-siliguri">৳</span>
                              {vPrice.toLocaleString()}
                            </span>
                          </button>
                        );
                      })}
                  </div>
                </div>
              ) : null}
            </div>

            {/* Added Items Table */}
            {items.length === 0 ? (
              <div className="py-8 text-center text-sm opacity-60 border border-dashed border-base-300 rounded-box">
                No products added yet. Search above to add products to this
                order.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="table">
                  <thead className="bg-base-200">
                    <tr>
                      <th>Product</th>
                      <th className="text-right">Unit Price</th>
                      <th className="text-center">Quantity</th>
                      <th className="text-right">Line Total</th>
                      <th className="text-right">Remove</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => {
                      const variantEntries = item.variantOptions
                        ? Object.entries(item.variantOptions)
                        : [];
                      return (
                        <tr key={item.key}>
                          <td>
                            <div className="flex items-center gap-3 min-w-44">
                              {item.image ? (
                                <img
                                  src={item.image}
                                  alt={item.title}
                                  className="h-10 w-10 rounded-lg object-cover shrink-0 bg-base-200"
                                />
                              ) : (
                                <div className="h-10 w-10 rounded-lg bg-base-200 flex items-center justify-center shrink-0 opacity-40">
                                  <LuImage />
                                </div>
                              )}
                              <div className="min-w-0">
                                <div className="font-medium line-clamp-1">
                                  {item.title}
                                </div>
                                {item.sku ? (
                                  <div className="text-xs opacity-60">
                                    SKU: {item.sku}
                                  </div>
                                ) : null}
                                {variantEntries.length > 0 ? (
                                  <div className="flex flex-wrap gap-1 mt-0.5">
                                    {variantEntries.map(([k, v]) => (
                                      <span
                                        key={k}
                                        className="badge badge-xs badge-ghost"
                                      >
                                        {k}: {v}
                                      </span>
                                    ))}
                                  </div>
                                ) : null}
                              </div>
                            </div>
                          </td>
                          <td className="text-right whitespace-nowrap">
                            <span className="font-hind-siliguri">৳</span>
                            {item.unitPrice.toLocaleString()}
                          </td>
                          <td>
                            <div className="flex items-center justify-center gap-1">
                              <button
                                type="button"
                                className="btn btn-xs btn-square btn-ghost"
                                aria-label="Decrease quantity"
                                onClick={() =>
                                  updateItemQuantity(
                                    item.key,
                                    item.quantity - 1,
                                  )
                                }
                                disabled={item.quantity <= 1}
                              >
                                <LuMinus />
                              </button>
                              <input
                                type="number"
                                min={1}
                                value={item.quantity}
                                onChange={(e) =>
                                  updateItemQuantity(
                                    item.key,
                                    Math.max(1, Number(e.target.value) || 1),
                                  )
                                }
                                className="input input-xs input-bordered w-14 text-center"
                              />
                              <button
                                type="button"
                                className="btn btn-xs btn-square btn-ghost"
                                aria-label="Increase quantity"
                                onClick={() =>
                                  updateItemQuantity(
                                    item.key,
                                    item.quantity + 1,
                                  )
                                }
                              >
                                <LuPlus />
                              </button>
                            </div>
                          </td>
                          <td className="text-right font-semibold whitespace-nowrap">
                            <span className="font-hind-siliguri">৳</span>
                            {(item.unitPrice * item.quantity).toLocaleString()}
                          </td>
                          <td className="text-right">
                            <button
                              type="button"
                              className="btn btn-xs btn-square btn-error"
                              aria-label={`Remove ${item.title}`}
                              onClick={() => removeItem(item.key)}
                            >
                              <LuTrash2 />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Shipping & Billing Address */}
          <section className="bg-base-100 p-5 rounded-box space-y-4">
            <h2 className="font-bold text-lg">Shipping & Billing Address</h2>

            <div className="grid sm:grid-cols-2 gap-4">
              <label className="form-control w-full sm:col-span-2">
                <span className="label-text text-xs font-medium mb-1 block">
                  Street / Delivery Address{" "}
                  <span className="text-error">*</span>
                </span>
                <input
                  type="text"
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="House, road, area..."
                  className="input input-bordered w-full rounded-full"
                />
              </label>

              <label className="form-control w-full">
                <span className="label-text text-xs font-medium mb-1 block">
                  District <span className="text-error">*</span>
                </span>
                <select
                  required
                  value={shippingDistrict}
                  onChange={(e) => {
                    setShippingDistrict(e.target.value);
                    setShippingThana("");
                  }}
                  className="select select-bordered w-full rounded-full"
                >
                  <option value="">Select District</option>
                  {DISTRICT_NAMES.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </label>

              <label className="form-control w-full">
                <span className="label-text text-xs font-medium mb-1 block">
                  Thana (Optional)
                </span>
                <select
                  value={shippingThana}
                  disabled={!shippingDistrict}
                  onChange={(e) => setShippingThana(e.target.value)}
                  className="select select-bordered w-full rounded-full"
                >
                  <option value="">
                    {shippingDistrict
                      ? "Select Thana"
                      : "Select district first"}
                  </option>
                  {shippingThanas.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>

              <label className="form-control w-full">
                <span className="label-text text-xs font-medium mb-1 block">
                  Country
                </span>
                <input
                  type="text"
                  value={shippingCountry}
                  onChange={(e) => setShippingCountry(e.target.value)}
                  className="input input-bordered w-full rounded-full"
                />
              </label>
            </div>

            <div className="pt-2">
              <label className="flex items-center gap-2 cursor-pointer text-sm">
                <input
                  type="checkbox"
                  className="checkbox checkbox-sm"
                  checked={deliveryAddressType === "different"}
                  onChange={(e) =>
                    setDeliveryAddressType(
                      e.target.checked ? "different" : "same",
                    )
                  }
                />
                <span>Use a different billing address</span>
              </label>
            </div>

            {deliveryAddressType === "different" ? (
              <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-base-200">
                <label className="form-control w-full sm:col-span-2">
                  <span className="label-text text-xs font-medium mb-1 block">
                    Billing Address <span className="text-error">*</span>
                  </span>
                  <input
                    type="text"
                    required
                    value={billingAddress}
                    onChange={(e) => setBillingAddress(e.target.value)}
                    placeholder="Billing street address..."
                    className="input input-bordered w-full rounded-full"
                  />
                </label>

                <label className="form-control w-full">
                  <span className="label-text text-xs font-medium mb-1 block">
                    Billing District <span className="text-error">*</span>
                  </span>
                  <select
                    required
                    value={billingDistrict}
                    onChange={(e) => {
                      setBillingDistrict(e.target.value);
                      setBillingThana("");
                    }}
                    className="select select-bordered w-full rounded-full"
                  >
                    <option value="">Select District</option>
                    {DISTRICT_NAMES.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="form-control w-full">
                  <span className="label-text text-xs font-medium mb-1 block">
                    Billing Thana (Optional)
                  </span>
                  <select
                    value={billingThana}
                    disabled={!billingDistrict}
                    onChange={(e) => setBillingThana(e.target.value)}
                    className="select select-bordered w-full rounded-full"
                  >
                    <option value="">
                      {billingDistrict
                        ? "Select Thana"
                        : "Select district first"}
                    </option>
                    {billingThanas.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="form-control w-full">
                  <span className="label-text text-xs font-medium mb-1 block">
                    Billing Country
                  </span>
                  <input
                    type="text"
                    value={billingCountry}
                    onChange={(e) => setBillingCountry(e.target.value)}
                    className="input input-bordered w-full rounded-full"
                  />
                </label>
              </div>
            ) : null}
          </section>
        </div>

        {/* Right Column: Status + Pricing + Summary */}
        <div className="space-y-5">
          <section className="bg-base-100 p-5 rounded-box space-y-4">
            <h2 className="font-bold text-lg">Order Status</h2>
            <label className="form-control w-full">
              <span className="label-text text-xs font-medium mb-1 block">
                Order / Shipping Status
              </span>
              <select
                className="select select-bordered w-full rounded-full"
                value={orderStatus}
                onChange={(e) => setOrderStatus(e.target.value as OrderStatus)}
              >
                <option value="order_placed">Order Placed</option>
                <option value="accepted">Accepted</option>
                <option value="in_progress">In Progress</option>
                <option value="on_the_way">On the Way</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </label>

            <label className="form-control w-full">
              <span className="label-text text-xs font-medium mb-1 block">
                Payment Status
              </span>
              <select
                className="select select-bordered w-full rounded-full"
                value={paymentStatus}
                onChange={(e) =>
                  setPaymentStatus(e.target.value as PaymentStatus)
                }
              >
                <option value="unpaid">Unpaid</option>
                <option value="paid">Paid</option>
                <option value="refunded">Refunded</option>
              </select>
            </label>
          </section>

          <section className="bg-base-100 p-5 rounded-box space-y-4">
            <h2 className="font-bold text-lg">Pricing & Totals</h2>

            <div className="grid grid-cols-2 gap-3">
              <label className="form-control w-full">
                <span className="label-text text-xs font-medium mb-1 flex items-center justify-between">
                  <span>Shipping Fee (৳)</span>
                  {calculatedShippingFee !== null && (
                    <button
                      type="button"
                      onClick={() => {
                        setShippingFeeManual(false);
                        setShippingFee(calculatedShippingFee);
                      }}
                      className="link link-primary text-[11px] no-underline hover:underline"
                    >
                      Auto (৳{calculatedShippingFee})
                    </button>
                  )}
                </span>
                <input
                  type="number"
                  min={0}
                  value={shippingFee}
                  onChange={(e) => {
                    setShippingFeeManual(true);
                    setShippingFee(Math.max(0, Number(e.target.value) || 0));
                  }}
                  className="input input-bordered w-full rounded-full"
                />
              </label>

              <label className="form-control w-full">
                <span className="label-text text-xs font-medium mb-1 block">
                  Discount (৳)
                </span>
                <input
                  type="number"
                  min={0}
                  value={couponDiscount}
                  onChange={(e) =>
                    setCouponDiscount(Math.max(0, Number(e.target.value) || 0))
                  }
                  className="input input-bordered w-full rounded-full"
                />
              </label>
            </div>

            <div className="divider my-1" />

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="opacity-70">Items ({totalItems})</span>
                <span>
                  <span className="font-hind-siliguri">৳</span>
                  {subtotal.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="opacity-70">Shipping Fee</span>
                <span>
                  <span className="font-hind-siliguri">৳</span>
                  {(shippingFee || 0).toLocaleString()}
                </span>
              </div>
              {couponDiscount > 0 ? (
                <div className="flex justify-between text-success">
                  <span>Discount</span>
                  <span>
                    -<span className="font-hind-siliguri">৳</span>
                    {couponDiscount.toLocaleString()}
                  </span>
                </div>
              ) : null}
              <div className="divider my-1" />
              <div className="flex justify-between text-base font-bold">
                <span>Grand Total</span>
                <span>
                  <span className="font-hind-siliguri">৳</span>
                  {grandTotal.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="pt-2 space-y-2">
              <button
                type="submit"
                disabled={mutation.isPending}
                className="btn btn-brand-primary rounded-full w-full"
              >
                {mutation.isPending ? (
                  <>
                    <span className="loading loading-spinner loading-xs" />
                    {mode === "edit" ? "Saving..." : "Creating..."}
                  </>
                ) : mode === "edit" ? (
                  "Save Changes"
                ) : (
                  "Create Order"
                )}
              </button>
              <Link
                href={backHref}
                className="btn btn-ghost rounded-full w-full"
              >
                Cancel
              </Link>
            </div>
          </section>
        </div>
      </div>
    </form>
  );
};

export default OrderForm;

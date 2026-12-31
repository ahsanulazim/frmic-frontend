"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import Select from "react-select";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Controller, SubmitHandler, useForm, useWatch } from "react-hook-form";
import { LuCheck, LuLogIn, LuMapPin, LuPlus, LuShoppingBag } from "react-icons/lu";
import { toast } from "sonner";
import { getMyAddresses, type SavedAddress } from "@/api/users";
import {
  computeShippingFee,
  getPublicShippingConfig,
} from "@/api/shipping";
import { api } from "@/axios/axios";
import { useAuth } from "@/context/AuthProvider";
import { useCart } from "@/context/CartProvider";
import {
  BANGLADESH_DISTRICTS,
  DISTRICT_NAMES,
} from "@/lib/bangladesh-locations";
import { type CheckoutFormData, checkoutSchema } from "@/schema/checkoutSchema";
import {
  generateMetaEventId,
  getMetaTrackingContext,
  trackMetaEvent,
} from "@/lib/metaPixel";
import { getStoredTrafficAttribution } from "@/lib/traffic-attribution";
import type { ConfirmedOrder } from "@/types/types";
import CheckoutSkeleton from "../skeleton/CheckoutSkeleton";
import CheckoutLoginModal from "./CheckoutLoginModal";
import CheckoutOtpModal from "./CheckoutOtpModal";
import { LATEST_CONFIRMED_ORDER_KEY } from "./OrderConfirmedClient";
import OrderSummary from "./OrderSummary";
import { getSelectStyles } from "./selectStyles";

export interface SelectOption {
  value: string;
  label: string;
}

const COUNTRY_OPTIONS: SelectOption[] = [
  { value: "Bangladesh", label: "Bangladesh" },
];

const DISTRICT_OPTIONS: SelectOption[] = DISTRICT_NAMES.map((district) => ({
  value: district,
  label: district,
}));

const CheckoutPageClient = () => {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const {
    items,
    isHydrated,
    totalItems,
    subtotal,
    hasFreeShipping,
    clearCart,
  } = useCart();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isOtpModalOpen, setIsOtpModalOpen] = useState(false);
  const [pendingCheckoutData, setPendingCheckoutData] =
    useState<CheckoutFormData | null>(null);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [isResendingOtp, setIsResendingOtp] = useState(false);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [otpExpiresIn, setOtpExpiresIn] = useState(0);
  const [otpResendCooldown, setOtpResendCooldown] = useState(0);
  const [selectedSavedAddressId, setSelectedSavedAddressId] = useState<
    string | "new" | null
  >(null);
  const hasAutoAppliedAddress = useRef(false);
  const hasTrackedCheckout = useRef(false);

  const { data: shippingConfig } = useQuery({
    queryKey: ["public-shipping-config"],
    queryFn: getPublicShippingConfig,
    staleTime: 60_000,
  });

  const { data: savedAddressesData } = useQuery({
    queryKey: ["my-addresses"],
    queryFn: getMyAddresses,
    enabled: Boolean(user),
  });

  const savedAddresses = useMemo(
    () => savedAddressesData?.addresses ?? [],
    [savedAddressesData?.addresses],
  );

  const taxes = 0;
  const couponDiscount = 0;

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    mode: "onTouched",
    defaultValues: {
      fullName: "",
      companyName: "",
      country: "Bangladesh",
      address: "",
      district: "",
      thana: "",
      phone: "",
      email: "",
      deliveryAddressType: "same",
      billingAddress: {
        address: "",
        district: "",
        thana: "",
      },
    },
  });

  const deliveryAddressType = useWatch({
    control,
    name: "deliveryAddressType",
  });
  const selectedDistrict = useWatch({
    control,
    name: "district",
  });
  const selectedBillingDistrict = useWatch({
    control,
    name: "billingAddress.district",
  });

  const shippingCalculation = useMemo(() => {
    if (hasFreeShipping) {
      return {
        shippingFee: 0,
        matchedZoneName: null,
        estimatedDays: "",
      };
    }
    if (!selectedDistrict || !shippingConfig) {
      return {
        shippingFee: 0,
        matchedZoneName: null,
        estimatedDays: "",
      };
    }
    return computeShippingFee({
      district: selectedDistrict,
      items: items.map((item) => ({
        quantity: item.quantity,
        freeShipping: item.freeShipping,
        weightGrams: item.weightGrams,
      })),
      zones: shippingConfig.zones,
      settings: shippingConfig.settings,
    });
  }, [hasFreeShipping, selectedDistrict, shippingConfig, items]);

  const shippingFee = shippingCalculation.shippingFee;
  const total = Math.max(0, subtotal + shippingFee + taxes - couponDiscount);

  const thanaOptions = useMemo<SelectOption[]>(() => {
    if (!selectedDistrict) return [];
    return (BANGLADESH_DISTRICTS[selectedDistrict] ?? []).map((thana) => ({
      value: thana,
      label: thana,
    }));
  }, [selectedDistrict]);

  const billingThanaOptions = useMemo<SelectOption[]>(() => {
    if (!selectedBillingDistrict) return [];
    return (BANGLADESH_DISTRICTS[selectedBillingDistrict] ?? []).map(
      (thana) => ({
        value: thana,
        label: thana,
      }),
    );
  }, [selectedBillingDistrict]);

  const applySavedAddress = useCallback(
    (addr: SavedAddress) => {
      setSelectedSavedAddressId(addr._id);
      setValue("fullName", addr.fullName, { shouldValidate: true });
      setValue("companyName", addr.companyName ?? "", { shouldValidate: true });
      setValue("country", addr.country || "Bangladesh", { shouldValidate: true });
      setValue("address", addr.address, { shouldValidate: true });
      setValue("district", addr.district, { shouldValidate: true });
      setValue("thana", addr.thana ?? "", { shouldValidate: true });
      setValue("phone", addr.phone, { shouldValidate: true });
      setValue("email", addr.email ?? "", { shouldValidate: true });
    },
    [setValue],
  );

  const handleUseNewAddress = () => {
    setSelectedSavedAddressId("new");
    setValue("fullName", user?.displayName?.trim() ?? "");
    setValue("companyName", "");
    setValue("country", "Bangladesh");
    setValue("address", "");
    setValue("district", "");
    setValue("thana", "");
    setValue("phone", "");
    setValue("email", user?.email ?? "");
  };

  // Auto-apply first saved address when logged-in user has saved addresses
  useEffect(() => {
    if (hasAutoAppliedAddress.current || savedAddresses.length === 0) return;
    hasAutoAppliedAddress.current = true;
    applySavedAddress(savedAddresses[0]);
  }, [savedAddresses, applySavedAddress]);

  // Prefill email and name when user is logged in (and no saved address applied)
  useEffect(() => {
    if (!user || selectedSavedAddressId) return;
    if (user.email) {
      setValue("email", user.email, { shouldDirty: false });
    }
    if (user.displayName) {
      setValue("fullName", user.displayName.trim(), { shouldDirty: false });
    }
  }, [user, selectedSavedAddressId, setValue]);

  // Track InitiateCheckout once when cart items are ready
  useEffect(() => {
    if (!isHydrated || items.length === 0 || hasTrackedCheckout.current) return;
    hasTrackedCheckout.current = true;

    trackMetaEvent("InitiateCheckout", {
      content_type: "product",
      currency: "BDT",
      value: subtotal,
      num_items: totalItems,
      content_ids: items.map((item) => item.productId),
      contents: items.map((item) => ({
        id: item.productId,
        quantity: item.quantity,
        item_price: item.unitPrice,
      })),
    });
  }, [isHydrated, items, subtotal, totalItems]);

  useEffect(() => {
    if (!isOtpModalOpen) return;
    const timer = window.setInterval(() => {
      setOtpExpiresIn((prev) => (prev > 0 ? prev - 1 : 0));
      setOtpResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isOtpModalOpen]);

  const sendOtpRequest = useCallback(async (phone: string) => {
    const response = await api.post<{
      message: string;
      expiresInSeconds?: number;
      resendCooldownSeconds?: number;
    }>("/api/orders/otp/send", { phone });

    setOtpExpiresIn(response.data?.expiresInSeconds ?? 300);
    setOtpResendCooldown(response.data?.resendCooldownSeconds ?? 60);
    setOtpError(null);
    return response.data;
  }, []);

  const onSubmit: SubmitHandler<CheckoutFormData> = async (data) => {
    if (items.length === 0) {
      toast.error("Your cart is empty.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await sendOtpRequest(data.phone);
      setPendingCheckoutData(data);
      setIsOtpModalOpen(true);
      toast.success(
        res?.message || "Verification code sent to your mobile number.",
      );
    } catch (error: unknown) {
      const errData = (
        error as {
          response?: { data?: { message?: string; retryAfterSeconds?: number } };
        }
      )?.response?.data;
      const message =
        errData?.message ||
        "We couldn't send the verification code right now. Please try again.";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (!pendingCheckoutData || otpResendCooldown > 0 || isResendingOtp) return;

    setIsResendingOtp(true);
    setOtpError(null);
    try {
      const res = await sendOtpRequest(pendingCheckoutData.phone);
      toast.success(res?.message || "A new verification code has been sent.");
    } catch (error: unknown) {
      const message =
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message ||
        "We couldn't resend the verification code right now. Please try again.";
      setOtpError(message);
      toast.error(message);
    } finally {
      setIsResendingOtp(false);
    }
  };

  const handleVerifyAndPlaceOrder = async (otp: string) => {
    if (!pendingCheckoutData || items.length === 0) return;

    setIsVerifyingOtp(true);
    setOtpError(null);
    try {
      const data = pendingCheckoutData;
      const purchaseEventId = generateMetaEventId("purchase");
      const orderPayload = {
        customer: {
          fullName: data.fullName,
          companyName: data.companyName || undefined,
          email: data.email || undefined,
          phone: data.phone,
        },
        shippingAddress: {
          country: data.country,
          address: data.address,
          district: data.district,
          thana: data.thana || "",
        },
        billingAddress:
          data.deliveryAddressType === "different"
            ? {
                country: data.country,
                address: data.billingAddress?.address || "",
                district: data.billingAddress?.district || "",
                thana: data.billingAddress?.thana || "",
              }
            : {
                country: data.country,
                address: data.address,
                district: data.district,
                thana: data.thana || "",
              },
        deliveryAddressType: data.deliveryAddressType,
        paymentMethod: "cash_on_delivery",
        otp,
        items: items.map((item) => ({
          productId: item.productId,
          variantId: item.variantId,
          quantity: item.quantity,
        })),
        metaTracking: getMetaTrackingContext(purchaseEventId),
        trafficSource: getStoredTrafficAttribution()?.source || "organic",
        utmCampaign: getStoredTrafficAttribution()?.utmCampaign || "",
      };

      const response = await api.post<{
        message: string;
        order?: ConfirmedOrder;
        metaEventId?: string;
      }>("/api/orders", orderPayload);

      if (response.data?.order) {
        sessionStorage.setItem(
          LATEST_CONFIRMED_ORDER_KEY,
          JSON.stringify({
            ...response.data.order,
            metaEventId: response.data.metaEventId || purchaseEventId,
          }),
        );
      }

      setIsOtpModalOpen(false);
      setPendingCheckoutData(null);
      clearCart();
      toast.success("Order confirmed! Payment will be collected on delivery.");
      router.push("/order-confirmed");
    } catch (error: unknown) {
      const message =
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message || "Could not verify OTP or place order. Please try again.";
      setOtpError(message);
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const inputBaseClass =
    "input input-bordered w-full rounded-full h-12 px-5 bg-base-100 text-sm focus:outline-none focus:border-brand-primary transition-colors";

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
            Checkout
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
            <Link
              href="/cart"
              className="hover:text-brand-primary transition-colors"
            >
              Shopping Cart
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-base-content font-medium">Checkout</span>
          </nav>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-360 mx-auto px-5 py-8 sm:py-12">
        {!isHydrated ? (
          <CheckoutSkeleton />
        ) : items.length === 0 ? (
          <div className="max-w-md mx-auto text-center py-16 px-6 rounded-2xl border border-base-300 bg-base-100">
            <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-base-200 text-base-content/50">
              <LuShoppingBag className="size-8" />
            </div>
            <h2 className="text-xl font-bold">Your Cart is Empty</h2>
            <p className="mt-2 text-sm text-base-content/70">
              Add some items to your cart before proceeding to checkout.
            </p>
            <Link
              href="/frames"
              className="btn btn-brand-primary rounded-full px-8 mt-6"
            >
              Browse Shop
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            aria-labelledby="billing-details-heading"
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            {/* Left: Guest Login Prompt + Billing Details Form */}
            <div className="lg:col-span-8 space-y-6">
              {!authLoading && !user && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-base-300 bg-base-200/60 px-5 py-4">
                  <div className="flex items-center gap-3 text-sm">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-primary/10 text-brand-primary">
                      <LuLogIn className="size-4" />
                    </span>
                    <div>
                      <p className="font-medium text-base-content">
                        Returning customer?
                      </p>
                      <p className="text-xs text-base-content/70">
                        Sign in to auto-fill your details and track your orders
                        easily.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsLoginModalOpen(true)}
                    className="btn btn-sm btn-brand-primary rounded-full px-5 self-start sm:self-center"
                  >
                    Login
                  </button>
                </div>
              )}

              <div>
                <h2
                  id="billing-details-heading"
                  className="text-xl font-bold mb-6"
                >
                  Billing Details
                </h2>

                {user && savedAddresses.length > 0 ? (
                  <div className="mb-6 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold flex items-center gap-1.5">
                        <LuMapPin className="size-4 text-brand-primary" />
                        <span>Saved Addresses</span>
                      </p>
                      <Link
                        href="/my-account/manage-address"
                        className="text-xs font-medium text-brand-primary hover:underline"
                      >
                        Manage Addresses
                      </Link>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {savedAddresses.map((addr) => {
                        const isSelected = selectedSavedAddressId === addr._id;
                        return (
                          <button
                            key={addr._id}
                            type="button"
                            onClick={() => applySavedAddress(addr)}
                            className={`text-left rounded-2xl border p-4 transition-colors cursor-pointer ${
                              isSelected
                                ? "border-brand-primary bg-brand-primary/5"
                                : "border-base-300 bg-base-100 hover:border-brand-primary/50"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="font-semibold text-sm text-base-content">
                                {addr.fullName}
                              </span>
                              {isSelected ? (
                                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-primary text-white">
                                  <LuCheck className="size-3" />
                                </span>
                              ) : null}
                            </div>
                            <p className="mt-1 text-xs text-base-content/70 line-clamp-2">
                              {addr.address}
                              {addr.thana ? `, ${addr.thana}` : ""},{" "}
                              {addr.district}
                            </p>
                            <p className="mt-1 text-xs text-base-content/60">
                              {addr.phone}
                            </p>
                          </button>
                        );
                      })}

                      <button
                        type="button"
                        onClick={handleUseNewAddress}
                        className={`text-left rounded-2xl border border-dashed p-4 transition-colors cursor-pointer flex items-center gap-2.5 ${
                          selectedSavedAddressId === "new"
                            ? "border-brand-primary bg-brand-primary/5 text-brand-primary"
                            : "border-base-300 bg-base-100 text-base-content/75 hover:border-brand-primary/50"
                        }`}
                      >
                        <LuPlus className="size-4 shrink-0" />
                        <span className="text-sm font-medium">
                          Use a new address
                        </span>
                      </button>
                    </div>
                  </div>
                ) : null}

                <div className="space-y-5">
                  {/* Full Name */}
                  <div>
                    <label
                      htmlFor="fullName"
                      className="block text-sm font-semibold mb-2"
                    >
                      Full Name <span aria-hidden="true" className="text-red-600">*</span>
                    </label>
                    <input
                      id="fullName"
                      type="text"
                      autoComplete="name"
                      placeholder="Ex. John Doe"
                      aria-invalid={errors.fullName ? "true" : "false"}
                      aria-describedby={
                        errors.fullName ? "fullName-error" : undefined
                      }
                      className={`${inputBaseClass} ${
                        errors.fullName ? "border-error" : ""
                      }`}
                      {...register("fullName")}
                    />
                    {errors.fullName && (
                      <p
                        id="fullName-error"
                        role="alert"
                        className="mt-1.5 text-xs text-error pl-2"
                      >
                        {errors.fullName.message}
                      </p>
                    )}
                  </div>

                  {/* Company Name (Optional) */}
                  <div>
                    <label
                      htmlFor="companyName"
                      className="block text-sm font-semibold mb-2"
                    >
                      Company Name (Optional)
                    </label>
                    <input
                      id="companyName"
                      type="text"
                      autoComplete="organization"
                      placeholder="Enter Company Name"
                      className={inputBaseClass}
                      {...register("companyName")}
                    />
                  </div>

                  {/* Country (Disabled, default Bangladesh) */}
                  <div>
                    <label
                      htmlFor="country"
                      className="block text-sm font-semibold mb-2"
                    >
                      Country <span aria-hidden="true" className="text-red-600">*</span>
                    </label>
                    <Controller
                      name="country"
                      control={control}
                      render={({ field }) => (
                        <Select<SelectOption, false>
                          instanceId="country-select"
                          inputId="country"
                          isDisabled
                          options={COUNTRY_OPTIONS}
                          value={
                            COUNTRY_OPTIONS.find(
                              (opt) => opt.value === field.value,
                            ) ?? COUNTRY_OPTIONS[0]
                          }
                          onChange={(option) =>
                            field.onChange(option?.value ?? "Bangladesh")
                          }
                          styles={getSelectStyles(Boolean(errors.country))}
                        />
                      )}
                    />
                    {errors.country && (
                      <p
                        role="alert"
                        className="mt-1.5 text-xs text-error pl-2"
                      >
                        {errors.country.message}
                      </p>
                    )}
                  </div>

                  {/* Full Address (House no, Road no, Village, etc.) */}
                  <div>
                    <label
                      htmlFor="address"
                      className="block text-sm font-semibold mb-2"
                    >
                      Address <span aria-hidden="true" className="text-red-600">*</span>
                    </label>
                    <input
                      id="address"
                      type="text"
                      autoComplete="street-address"
                      placeholder="House no, road no, village / area name, etc."
                      aria-invalid={errors.address ? "true" : "false"}
                      aria-describedby={
                        errors.address ? "address-error" : undefined
                      }
                      className={`${inputBaseClass} ${
                        errors.address ? "border-error" : ""
                      }`}
                      {...register("address")}
                    />
                    {errors.address && (
                      <p
                        id="address-error"
                        role="alert"
                        className="mt-1.5 text-xs text-error pl-2"
                      >
                        {errors.address.message}
                      </p>
                    )}
                  </div>

                  {/* District (64 Districts) & Thana (Optional) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="district"
                        className="block text-sm font-semibold mb-2"
                      >
                        District <span aria-hidden="true" className="text-red-600">*</span>
                      </label>
                      <Controller
                        name="district"
                        control={control}
                        render={({ field }) => (
                          <Select<SelectOption, false>
                            instanceId="district-select"
                            inputId="district"
                            isSearchable
                            placeholder="Search or select district"
                            options={DISTRICT_OPTIONS}
                            value={
                              DISTRICT_OPTIONS.find(
                                (opt) => opt.value === field.value,
                              ) ?? null
                            }
                            onChange={(option) => {
                              field.onChange(option?.value ?? "");
                              setValue("thana", "");
                            }}
                            onBlur={field.onBlur}
                            styles={getSelectStyles(Boolean(errors.district))}
                          />
                        )}
                      />
                      {errors.district && (
                        <p
                          id="district-error"
                          role="alert"
                          className="mt-1.5 text-xs text-error pl-2"
                        >
                          {errors.district.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="thana"
                        className="block text-sm font-semibold mb-2"
                      >
                        Thana (Optional)
                      </label>
                      <Controller
                        name="thana"
                        control={control}
                        render={({ field }) => (
                          <Select<SelectOption, false>
                            instanceId="thana-select"
                            inputId="thana"
                            isSearchable
                            isClearable
                            isDisabled={!selectedDistrict}
                            placeholder={
                              selectedDistrict
                                ? "Search or select thana"
                                : "Select district first"
                            }
                            options={thanaOptions}
                            value={
                              thanaOptions.find(
                                (opt) => opt.value === field.value,
                              ) ?? null
                            }
                            onChange={(option) =>
                              field.onChange(option?.value ?? "")
                            }
                            onBlur={field.onBlur}
                            styles={getSelectStyles(false)}
                          />
                        )}
                      />
                    </div>
                  </div>

                  {/* Phone */}
                  <div>
                    <label
                      htmlFor="phone"
                      className="block text-sm font-semibold mb-2"
                    >
                      Phone <span aria-hidden="true" className="text-red-600">*</span>
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="Enter Phone Number"
                      aria-invalid={errors.phone ? "true" : "false"}
                      aria-describedby={
                        errors.phone ? "phone-error" : undefined
                      }
                      className={`${inputBaseClass} ${
                        errors.phone ? "border-error" : ""
                      }`}
                      {...register("phone")}
                    />
                    {errors.phone && (
                      <p
                        id="phone-error"
                        role="alert"
                        className="mt-1.5 text-xs text-error pl-2"
                      >
                        {errors.phone.message}
                      </p>
                    )}
                  </div>

                  {/* Email (Optional) */}
                  <div>
                    <label
                      htmlFor="email"
                      className="block text-sm font-semibold mb-2"
                    >
                      Email (Optional)
                    </label>
                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      placeholder="Enter Email Address"
                      aria-invalid={errors.email ? "true" : "false"}
                      aria-describedby={
                        errors.email ? "email-error" : undefined
                      }
                      className={`${inputBaseClass} ${
                        errors.email ? "border-error" : ""
                      }`}
                      {...register("email")}
                    />
                    {errors.email && (
                      <p
                        id="email-error"
                        role="alert"
                        className="mt-1.5 text-xs text-error pl-2"
                      >
                        {errors.email.message}
                      </p>
                    )}
                  </div>

                  {/* Delivery Address Radio Options */}
                  <fieldset>
                    <legend className="block text-sm font-semibold mb-2.5">
                      Delivery Address <span aria-hidden="true" className="text-red-600">*</span>
                    </legend>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <label
                        htmlFor="delivery-same"
                        className={`flex items-center gap-3 rounded-full border px-5 h-12 cursor-pointer transition-colors ${
                          deliveryAddressType === "same"
                            ? "border-brand-primary bg-brand-primary/5"
                            : "border-base-300 bg-base-100 hover:border-base-content/30"
                        }`}
                      >
                        <input
                          id="delivery-same"
                          type="radio"
                          value="same"
                          className="radio radio-sm checked:border-brand-primary"
                          {...register("deliveryAddressType")}
                        />
                        <span className="text-sm font-medium">
                          Same as shipping address
                        </span>
                      </label>

                      <label
                        htmlFor="delivery-different"
                        className={`flex items-center gap-3 rounded-full border px-5 h-12 cursor-pointer transition-colors ${
                          deliveryAddressType === "different"
                            ? "border-brand-primary bg-brand-primary/5"
                            : "border-base-300 bg-base-100 hover:border-base-content/30"
                        }`}
                      >
                        <input
                          id="delivery-different"
                          type="radio"
                          value="different"
                          className="radio radio-sm checked:border-brand-primary"
                          {...register("deliveryAddressType")}
                        />
                        <span className="text-sm font-medium">
                          Use a different billing address
                        </span>
                      </label>
                    </div>
                  </fieldset>

                  {/* Conditional Alternate Billing Address */}
                  {deliveryAddressType === "different" && (
                    <div className="rounded-2xl border border-base-300 bg-base-200/40 p-5 space-y-4">
                      <h3 className="text-sm font-semibold">
                        Alternate Billing Address
                      </h3>

                      <div>
                        <label
                          htmlFor="billing-address"
                          className="block text-sm font-medium mb-1.5"
                        >
                          Address <span aria-hidden="true" className="text-red-600">*</span>
                        </label>
                        <input
                          id="billing-address"
                          type="text"
                          autoComplete="billing street-address"
                          placeholder="House no, road no, village / area name, etc."
                          className={`${inputBaseClass} ${
                            errors.billingAddress?.address ? "border-error" : ""
                          }`}
                          {...register("billingAddress.address")}
                        />
                        {errors.billingAddress?.address && (
                          <p
                            role="alert"
                            className="mt-1.5 text-xs text-error pl-2"
                          >
                            {errors.billingAddress.address.message}
                          </p>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="billing-district"
                            className="block text-sm font-medium mb-1.5"
                          >
                            District <span aria-hidden="true" className="text-red-600">*</span>
                          </label>
                          <Controller
                            name="billingAddress.district"
                            control={control}
                            render={({ field }) => (
                              <Select<SelectOption, false>
                                instanceId="billing-district-select"
                                inputId="billing-district"
                                isSearchable
                                placeholder="Search or select district"
                                options={DISTRICT_OPTIONS}
                                value={
                                  DISTRICT_OPTIONS.find(
                                    (opt) => opt.value === field.value,
                                  ) ?? null
                                }
                                onChange={(option) => {
                                  field.onChange(option?.value ?? "");
                                  setValue("billingAddress.thana", "");
                                }}
                                onBlur={field.onBlur}
                                styles={getSelectStyles(
                                  Boolean(errors.billingAddress?.district),
                                )}
                              />
                            )}
                          />
                          {errors.billingAddress?.district && (
                            <p
                              role="alert"
                              className="mt-1.5 text-xs text-error pl-2"
                            >
                              {errors.billingAddress.district.message}
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="billing-thana"
                            className="block text-sm font-medium mb-1.5"
                          >
                            Thana (Optional)
                          </label>
                          <Controller
                            name="billingAddress.thana"
                            control={control}
                            render={({ field }) => (
                              <Select<SelectOption, false>
                                instanceId="billing-thana-select"
                                inputId="billing-thana"
                                isSearchable
                                isClearable
                                isDisabled={!selectedBillingDistrict}
                                placeholder={
                                  selectedBillingDistrict
                                    ? "Search or select thana"
                                    : "Select district first"
                                }
                                options={billingThanaOptions}
                                value={
                                  billingThanaOptions.find(
                                    (opt) => opt.value === field.value,
                                  ) ?? null
                                }
                                onChange={(option) =>
                                  field.onChange(option?.value ?? "")
                                }
                                onBlur={field.onBlur}
                                styles={getSelectStyles(false)}
                              />
                            )}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Order Summary Card */}
            <OrderSummary
              totalItems={totalItems}
              subtotal={subtotal}
              shippingFee={shippingFee}
              taxes={taxes}
              couponDiscount={couponDiscount}
              total={total}
              hasFreeShipping={hasFreeShipping}
              isDistrictSelected={Boolean(selectedDistrict)}
              matchedZoneName={shippingCalculation.matchedZoneName}
              estimatedDays={shippingCalculation.estimatedDays}
              isSubmitting={isSubmitting}
            />
          </form>
        )}
      </section>
      <CheckoutLoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
      />
      <CheckoutOtpModal
        isOpen={isOtpModalOpen}
        phone={pendingCheckoutData?.phone || ""}
        isVerifying={isVerifyingOtp}
        isResending={isResendingOtp}
        resendCooldown={otpResendCooldown}
        expiresIn={otpExpiresIn}
        errorMessage={otpError}
        onClose={() => {
          if (!isVerifyingOtp) {
            setIsOtpModalOpen(false);
            setOtpError(null);
          }
        }}
        onVerify={handleVerifyAndPlaceOrder}
        onResend={handleResendOtp}
      />
    </div>
  );
};

export default CheckoutPageClient;

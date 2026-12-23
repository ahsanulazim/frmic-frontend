"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { Controller, SubmitHandler, useForm, useWatch } from "react-hook-form";
import Select from "react-select";
import { toast } from "sonner";
import { z } from "zod";
import {
  addMyAddress,
  deleteMyAddress,
  getMyAddresses,
  updateMyAddress,
  type SavedAddress,
} from "@/api/users";
import { type SelectOption } from "@/components/cart/CheckoutPageClient";
import { getSelectStyles } from "@/components/cart/selectStyles";
import { useAuth } from "@/context/AuthProvider";
import {
  BANGLADESH_DISTRICTS,
  DISTRICT_NAMES,
} from "@/lib/bangladesh-locations";

const manageAddressSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name is required")
    .max(120, "Full name is too long"),
  companyName: z
    .string()
    .trim()
    .max(100, "Company name is too long")
    .optional(),
  country: z.string().trim().min(1, "Country is required"),
  address: z
    .string()
    .trim()
    .min(5, "Please enter your house no, road no, village/area, etc.")
    .max(300, "Address is too long"),
  district: z.string().trim().min(1, "District is required"),
  thana: z.string().trim().optional(),
  phone: z
    .string()
    .trim()
    .min(10, "Please enter a valid phone number")
    .max(20, "Phone number is too long")
    .regex(/^[+\d\s()-]+$/, "Phone number contains invalid characters"),
  email: z.string().trim().email("Please enter a valid email address"),
});

type ManageAddressFormData = z.infer<typeof manageAddressSchema>;

const COUNTRY_OPTIONS: SelectOption[] = [
  { value: "Bangladesh", label: "Bangladesh" },
];

const DISTRICT_OPTIONS: SelectOption[] = DISTRICT_NAMES.map((district) => ({
  value: district,
  label: district,
}));

const EMPTY_VALUES: ManageAddressFormData = {
  fullName: "",
  companyName: "",
  country: "Bangladesh",
  address: "",
  district: "",
  thana: "",
  phone: "",
  email: "",
};

const inputBaseClass =
  "input input-bordered w-full rounded-full h-12 px-5 bg-base-100 text-sm focus:outline-none focus:border-brand-primary transition-colors";

const ManageAddressPage = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["my-addresses"],
    queryFn: getMyAddresses,
  });

  const addresses = data?.addresses ?? [];

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors },
  } = useForm<ManageAddressFormData>({
    resolver: zodResolver(manageAddressSchema),
    mode: "onTouched",
    defaultValues: EMPTY_VALUES,
  });

  const selectedDistrict = useWatch({
    control,
    name: "district",
  });

  const thanaOptions = useMemo<SelectOption[]>(() => {
    if (!selectedDistrict) return [];
    return (BANGLADESH_DISTRICTS[selectedDistrict] ?? []).map((thana) => ({
      value: thana,
      label: thana,
    }));
  }, [selectedDistrict]);

  useEffect(() => {
    if (!user || editingId) return;
    if (user.email) {
      setValue("email", user.email, { shouldDirty: false });
    }
    if (user.displayName) {
      setValue("fullName", user.displayName.trim(), { shouldDirty: false });
    }
  }, [user, editingId, setValue]);

  const resetToDefault = () => {
    setEditingId(null);
    reset({
      ...EMPTY_VALUES,
      fullName: user?.displayName?.trim() ?? "",
      email: user?.email ?? "",
    });
  };

  const addMutation = useMutation({
    mutationFn: addMyAddress,
    onSuccess: (res) => {
      queryClient.setQueryData(["my-addresses"], { addresses: res.addresses });
      resetToDefault();
      toast.success("New address added.");
    },
    onError: () => {
      toast.error("Could not save address. Please try again.");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      addressId,
      payload,
    }: {
      addressId: string;
      payload: ManageAddressFormData;
    }) => updateMyAddress(addressId, payload),
    onSuccess: (res) => {
      queryClient.setQueryData(["my-addresses"], { addresses: res.addresses });
      resetToDefault();
      toast.success("Address updated.");
    },
    onError: () => {
      toast.error("Could not update address. Please try again.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteMyAddress,
    onSuccess: (res, deletedId) => {
      queryClient.setQueryData(["my-addresses"], { addresses: res.addresses });
      if (editingId === deletedId) {
        resetToDefault();
      }
      toast.success("Address removed.");
    },
    onError: () => {
      toast.error("Could not delete address. Please try again.");
    },
  });

  const handleEdit = (addr: SavedAddress) => {
    setEditingId(addr._id);
    reset({
      fullName: addr.fullName,
      companyName: addr.companyName ?? "",
      country: addr.country,
      address: addr.address,
      district: addr.district,
      thana: addr.thana ?? "",
      phone: addr.phone,
      email: addr.email,
    });
  };

  const onSubmit: SubmitHandler<ManageAddressFormData> = (formData) => {
    if (editingId) {
      updateMutation.mutate({ addressId: editingId, payload: formData });
      return;
    }
    addMutation.mutate(formData);
  };

  const isSaving = addMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-8">
      {/* Saved Addresses List */}
      {isLoading ? (
        <div className="skeleton h-24 w-full rounded-2xl" />
      ) : addresses.length > 0 ? (
        <div className="rounded-2xl border border-base-200 bg-base-100 divide-y divide-base-200">
          {addresses.map((addr) => (
            <div
              key={addr._id}
              className="px-5 py-4 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="space-y-0.5 min-w-0">
                <p className="font-semibold text-sm sm:text-base text-base-content">
                  {addr.fullName}
                </p>
                <p className="text-xs sm:text-sm text-base-content/60">
                  {addr.address}
                  {addr.thana ? `, ${addr.thana}` : ""}, {addr.district},{" "}
                  {addr.country}
                </p>
              </div>

              <div className="flex items-center gap-4 text-sm font-medium shrink-0">
                <button
                  type="button"
                  onClick={() => handleEdit(addr)}
                  className="text-brand-primary hover:underline cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  disabled={deleteMutation.isPending}
                  onClick={() => deleteMutation.mutate(addr._id)}
                  className="text-error hover:underline cursor-pointer disabled:opacity-50"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-base-200 bg-base-100 p-6 text-center text-sm text-base-content/60">
          No saved addresses yet. Add one below.
        </div>
      )}

      {/* Add / Edit Address Form (Matches Checkout Form) */}
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-base-content">
            {editingId ? "Edit Address" : "Add New Address"}
          </h2>
          {editingId ? (
            <button
              type="button"
              onClick={resetToDefault}
              className="text-sm text-base-content/60 hover:text-base-content cursor-pointer"
            >
              Cancel Edit
            </button>
          ) : null}
        </div>

        {/* Full Name */}
        <div>
          <label
            htmlFor="fullName"
            className="block text-sm font-semibold mb-2"
          >
            Full Name{" "}
            <span aria-hidden="true" className="text-red-600">
              *
            </span>
          </label>
          <input
            id="fullName"
            type="text"
            autoComplete="name"
            placeholder="Ex. John Doe"
            aria-invalid={errors.fullName ? "true" : "false"}
            className={`${inputBaseClass} ${
              errors.fullName ? "border-error" : ""
            }`}
            {...register("fullName")}
          />
          {errors.fullName ? (
            <p role="alert" className="mt-1.5 text-xs text-error pl-2">
              {errors.fullName.message}
            </p>
          ) : null}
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
          <label htmlFor="country" className="block text-sm font-semibold mb-2">
            Country{" "}
            <span aria-hidden="true" className="text-red-600">
              *
            </span>
          </label>
          <Controller
            name="country"
            control={control}
            render={({ field }) => (
              <Select<SelectOption, false>
                instanceId="manage-address-country-select"
                inputId="country"
                isDisabled
                options={COUNTRY_OPTIONS}
                value={
                  COUNTRY_OPTIONS.find((opt) => opt.value === field.value) ??
                  COUNTRY_OPTIONS[0]
                }
                onChange={(option) =>
                  field.onChange(option?.value ?? "Bangladesh")
                }
                styles={getSelectStyles(Boolean(errors.country))}
              />
            )}
          />
          {errors.country ? (
            <p role="alert" className="mt-1.5 text-xs text-error pl-2">
              {errors.country.message}
            </p>
          ) : null}
        </div>

        {/* Full Address */}
        <div>
          <label htmlFor="address" className="block text-sm font-semibold mb-2">
            Address{" "}
            <span aria-hidden="true" className="text-red-600">
              *
            </span>
          </label>
          <input
            id="address"
            type="text"
            autoComplete="street-address"
            placeholder="House no, road no, village / area name, etc."
            aria-invalid={errors.address ? "true" : "false"}
            className={`${inputBaseClass} ${
              errors.address ? "border-error" : ""
            }`}
            {...register("address")}
          />
          {errors.address ? (
            <p role="alert" className="mt-1.5 text-xs text-error pl-2">
              {errors.address.message}
            </p>
          ) : null}
        </div>

        {/* District & Thana (Optional) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label
              htmlFor="district"
              className="block text-sm font-semibold mb-2"
            >
              District{" "}
              <span aria-hidden="true" className="text-red-600">
                *
              </span>
            </label>
            <Controller
              name="district"
              control={control}
              render={({ field }) => (
                <Select<SelectOption, false>
                  instanceId="manage-address-district-select"
                  inputId="district"
                  isSearchable
                  placeholder="Search or select district"
                  options={DISTRICT_OPTIONS}
                  value={
                    DISTRICT_OPTIONS.find((opt) => opt.value === field.value) ??
                    null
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
            {errors.district ? (
              <p role="alert" className="mt-1.5 text-xs text-error pl-2">
                {errors.district.message}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="thana" className="block text-sm font-semibold mb-2">
              Thana (Optional)
            </label>
            <Controller
              name="thana"
              control={control}
              render={({ field }) => (
                <Select<SelectOption, false>
                  instanceId="manage-address-thana-select"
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
                    thanaOptions.find((opt) => opt.value === field.value) ??
                    null
                  }
                  onChange={(option) => field.onChange(option?.value ?? "")}
                  onBlur={field.onBlur}
                  styles={getSelectStyles(false)}
                />
              )}
            />
          </div>
        </div>

        {/* Phone */}
        <div>
          <label htmlFor="phone" className="block text-sm font-semibold mb-2">
            Phone{" "}
            <span aria-hidden="true" className="text-red-600">
              *
            </span>
          </label>
          <input
            id="phone"
            type="tel"
            autoComplete="tel"
            placeholder="Enter Phone Number"
            aria-invalid={errors.phone ? "true" : "false"}
            className={`${inputBaseClass} ${
              errors.phone ? "border-error" : ""
            }`}
            {...register("phone")}
          />
          {errors.phone ? (
            <p role="alert" className="mt-1.5 text-xs text-error pl-2">
              {errors.phone.message}
            </p>
          ) : null}
        </div>

        {/* Email */}
        <div>
          <label htmlFor="email" className="block text-sm font-semibold mb-2">
            Email{" "}
            <span aria-hidden="true" className="text-red-600">
              *
            </span>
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
            className={`${inputBaseClass} ${
              errors.email ? "border-error" : ""
            }`}
            {...register("email")}
          />
          {errors.email ? (
            <p role="alert" className="mt-1.5 text-xs text-error pl-2">
              {errors.email.message}
            </p>
          ) : null}
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={isSaving}
            className={`btn ${isSaving ? "" : "btn-brand-primary"} rounded-full px-7 font-medium`}
          >
            {isSaving
              ? "Saving..."
              : editingId
                ? "Update Address"
                : "Add Address"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ManageAddressPage;

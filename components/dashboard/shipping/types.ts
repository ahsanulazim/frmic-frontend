import type { AxiosError } from "axios";

export interface DistrictOption {
  value: string;
  label: string;
  isDisabled?: boolean;
}

export interface ZoneFormState {
  name: string;
  districts: string[];
  baseRate: string;
  baseWeightGrams: string;
  extraWeightStepGrams: string;
  extraWeightRate: string;
  estimatedDays: string;
  sortOrder: string;
  isActive: boolean;
}

export const DEFAULT_ZONE_FORM: ZoneFormState = {
  name: "",
  districts: [],
  baseRate: "60",
  baseWeightGrams: "1000",
  extraWeightStepGrams: "1000",
  extraWeightRate: "20",
  estimatedDays: "1-2 days",
  sortOrder: "0",
  isActive: true,
};

export const getShippingErrorMessage = (
  error: unknown,
  fallback: string,
): string => {
  const err = error as AxiosError<{ message?: string }>;
  return err?.response?.data?.message || fallback;
};

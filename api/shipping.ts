import { api } from "@/axios/axios";

export interface ShippingZone {
  _id: string;
  name: string;
  districts: string[];
  baseRate: number;
  baseWeightGrams: number;
  extraWeightStepGrams: number;
  extraWeightRate: number;
  estimatedDays: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface ShippingSettings {
  _id?: string;
  key?: string;
  defaultBaseRate: number;
  defaultBaseWeightGrams: number;
  defaultExtraWeightStepGrams: number;
  defaultExtraWeightRate: number;
}

export interface ShippingConfigResponse {
  zones: ShippingZone[];
  settings: ShippingSettings;
}

export interface CreateShippingZonePayload {
  name: string;
  districts: string[];
  baseRate: number;
  baseWeightGrams: number;
  extraWeightStepGrams: number;
  extraWeightRate: number;
  estimatedDays?: string;
  isActive?: boolean;
  sortOrder?: number;
}

export type UpdateShippingZonePayload = Partial<CreateShippingZonePayload>;

export interface UpdateShippingSettingsPayload {
  defaultBaseRate: number;
  defaultBaseWeightGrams: number;
  defaultExtraWeightStepGrams: number;
  defaultExtraWeightRate: number;
}

export interface ShippingCalculableItem {
  quantity: number;
  freeShipping?: boolean;
  weightGrams?: number;
}

export interface ShippingCalculationResult {
  shippingFee: number;
  baseRate: number;
  weightCharge: number;
  chargeableWeightGrams: number;
  isFreeShipping: boolean;
  matchedZoneName: string | null;
  estimatedDays: string;
}

export const computeShippingFee = (params: {
  district?: string;
  items: ShippingCalculableItem[];
  zones: ShippingZone[];
  settings: ShippingSettings;
}): ShippingCalculationResult => {
  const { district, items, zones, settings } = params;

  if (!items.length || items.every((item) => Boolean(item.freeShipping))) {
    return {
      shippingFee: 0,
      baseRate: 0,
      weightCharge: 0,
      chargeableWeightGrams: 0,
      isFreeShipping: true,
      matchedZoneName: null,
      estimatedDays: "",
    };
  }

  let chargeableWeightGrams = 0;
  for (const item of items) {
    if (item.freeShipping) continue;
    const weight = Math.max(0, Number(item.weightGrams) || 0);
    const qty = Math.max(1, Number(item.quantity) || 1);
    chargeableWeightGrams += weight * qty;
  }

  const normalizedDistrict = (district || "").trim().toLowerCase();
  const matchedZone = normalizedDistrict
    ? zones.find(
        (zone) =>
          zone.isActive !== false &&
          zone.districts.some(
            (d) => d.trim().toLowerCase() === normalizedDistrict,
          ),
      )
    : undefined;

  const baseRate = matchedZone
    ? matchedZone.baseRate
    : settings.defaultBaseRate;
  const baseWeightGrams = matchedZone
    ? matchedZone.baseWeightGrams
    : settings.defaultBaseWeightGrams;
  const extraWeightStepGrams = Math.max(
    1,
    matchedZone
      ? matchedZone.extraWeightStepGrams
      : settings.defaultExtraWeightStepGrams,
  );
  const extraWeightRate = matchedZone
    ? matchedZone.extraWeightRate
    : settings.defaultExtraWeightRate;

  let weightCharge = 0;
  if (extraWeightRate > 0 && chargeableWeightGrams > baseWeightGrams) {
    const extraGrams = chargeableWeightGrams - baseWeightGrams;
    const steps = Math.ceil(extraGrams / extraWeightStepGrams);
    weightCharge = steps * extraWeightRate;
  }

  const shippingFee = Math.max(0, Math.round(baseRate + weightCharge));

  return {
    shippingFee,
    baseRate,
    weightCharge,
    chargeableWeightGrams,
    isFreeShipping: false,
    matchedZoneName: matchedZone?.name ?? null,
    estimatedDays: matchedZone?.estimatedDays ?? "",
  };
};

export const getPublicShippingConfig =
  async (): Promise<ShippingConfigResponse> => {
    const { data } = await api.get<ShippingConfigResponse>(
      "/api/shipping/config",
    );
    return data;
  };

export const getAdminShippingConfig =
  async (): Promise<ShippingConfigResponse> => {
    const { data } = await api.get<ShippingConfigResponse>(
      "/api/shipping/admin",
    );
    return data;
  };

export const createShippingZone = async (
  payload: CreateShippingZonePayload,
): Promise<ShippingZone> => {
  const { data } = await api.post<{ message: string; zone: ShippingZone }>(
    "/api/shipping/zones",
    payload,
  );
  return data.zone;
};

export const updateShippingZone = async (
  id: string,
  payload: UpdateShippingZonePayload,
): Promise<ShippingZone> => {
  const { data } = await api.patch<{ message: string; zone: ShippingZone }>(
    `/api/shipping/zones/${id}`,
    payload,
  );
  return data.zone;
};

export const deleteShippingZone = async (id: string): Promise<void> => {
  await api.delete(`/api/shipping/zones/${id}`);
};

export const seedDefaultShippingZones =
  async (): Promise<ShippingConfigResponse> => {
    const { data } = await api.post<
      ShippingConfigResponse & { message: string }
    >("/api/shipping/zones/seed-defaults");
    return data;
  };

export const updateShippingSettings = async (
  payload: UpdateShippingSettingsPayload,
): Promise<ShippingSettings> => {
  const { data } = await api.put<{
    message: string;
    settings: ShippingSettings;
  }>("/api/shipping/settings", payload);
  return data.settings;
};

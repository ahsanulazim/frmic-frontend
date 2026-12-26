"use client";

import { useMemo, useState } from "react";
import { LuX } from "react-icons/lu";
import Select from "react-select";
import { toast } from "sonner";
import type {
  CreateShippingZonePayload,
  ShippingZone,
} from "@/api/shipping";
import { DISTRICT_NAMES } from "@/lib/bangladesh-locations";
import { districtSelectStyles } from "./districtSelectStyles";
import {
  DEFAULT_ZONE_FORM,
  type DistrictOption,
  type ZoneFormState,
} from "./types";

interface ShippingZoneModalProps {
  isOpen: boolean;
  editingZone: ShippingZone | null;
  zones: ShippingZone[];
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateShippingZonePayload) => void;
}

const buildInitialForm = (
  editingZone: ShippingZone | null,
  zonesCount: number,
): ZoneFormState => {
  if (!editingZone) {
    return {
      ...DEFAULT_ZONE_FORM,
      sortOrder: String(zonesCount + 1),
    };
  }
  return {
    name: editingZone.name,
    districts: editingZone.districts,
    baseRate: String(editingZone.baseRate),
    baseWeightGrams: String(editingZone.baseWeightGrams),
    extraWeightStepGrams: String(editingZone.extraWeightStepGrams),
    extraWeightRate: String(editingZone.extraWeightRate),
    estimatedDays: editingZone.estimatedDays || "",
    sortOrder: String(editingZone.sortOrder ?? 0),
    isActive: editingZone.isActive,
  };
};

const ShippingZoneModal = ({
  isOpen,
  editingZone,
  zones,
  isSubmitting,
  onClose,
  onSubmit,
}: ShippingZoneModalProps) => {
  const [zoneForm, setZoneForm] = useState<ZoneFormState>(() =>
    buildInitialForm(editingZone, zones.length),
  );

  const occupiedDistricts = useMemo(() => {
    const set = new Set<string>();
    for (const z of zones) {
      if (!z.isActive) continue;
      if (editingZone && z._id === editingZone._id) continue;
      for (const d of z.districts) {
        set.add(d.toLowerCase());
      }
    }
    return set;
  }, [zones, editingZone]);

  const districtOptions = useMemo<DistrictOption[]>(
    () =>
      DISTRICT_NAMES.map((d) => {
        const disabled =
          zoneForm.isActive && occupiedDistricts.has(d.toLowerCase());
        return {
          value: d,
          label: disabled ? `${d} (assigned)` : d,
          isDisabled: disabled,
        };
      }),
    [occupiedDistricts, zoneForm.isActive],
  );

  const selectedDistrictOptions = useMemo(
    () =>
      zoneForm.districts.map((d) => ({
        value: d,
        label: d,
      })),
    [zoneForm.districts],
  );

  if (!isOpen) return null;

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!zoneForm.name.trim()) {
      toast.error("Zone name is required.");
      return;
    }
    if (zoneForm.districts.length === 0) {
      toast.error("Select at least one district.");
      return;
    }

    onSubmit({
      name: zoneForm.name.trim(),
      districts: zoneForm.districts,
      baseRate: Math.max(0, Number(zoneForm.baseRate) || 0),
      baseWeightGrams: Math.max(0, Number(zoneForm.baseWeightGrams) || 0),
      extraWeightStepGrams: Math.max(
        1,
        Number(zoneForm.extraWeightStepGrams) || 1000,
      ),
      extraWeightRate: Math.max(0, Number(zoneForm.extraWeightRate) || 0),
      estimatedDays: zoneForm.estimatedDays.trim(),
      sortOrder: Number(zoneForm.sortOrder) || 0,
      isActive: zoneForm.isActive,
    });
  };

  return (
    <div className="modal modal-open">
      <div className="modal-box max-w-2xl overflow-visible">
        <div className="flex items-center justify-between pb-3 border-b border-base-200">
          <h3 className="text-lg font-bold">
            {editingZone ? "Edit Shipping Zone" : "Create Shipping Zone"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-ghost btn-sm btn-circle"
          >
            <LuX className="size-4" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="space-y-4 pt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label py-1">
                <span className="label-text text-xs font-semibold">
                  Zone Name *
                </span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Inside Dhaka"
                className="input input-bordered input-sm w-full"
                value={zoneForm.name}
                onChange={(e) =>
                  setZoneForm({ ...zoneForm, name: e.target.value })
                }
              />
            </div>

            <div>
              <label className="label py-1">
                <span className="label-text text-xs font-semibold">
                  Estimated Delivery (Optional)
                </span>
              </label>
              <input
                type="text"
                placeholder="e.g. 1-2 days"
                className="input input-bordered input-sm w-full"
                value={zoneForm.estimatedDays}
                onChange={(e) =>
                  setZoneForm({
                    ...zoneForm,
                    estimatedDays: e.target.value,
                  })
                }
              />
            </div>
          </div>

          <div>
            <label className="label py-1">
              <span className="label-text text-xs font-semibold">
                Districts *
              </span>
            </label>
            <Select<DistrictOption, true>
              instanceId="shipping-zone-districts"
              isMulti
              isSearchable
              placeholder="Select districts..."
              options={districtOptions}
              value={selectedDistrictOptions}
              onChange={(selected) =>
                setZoneForm({
                  ...zoneForm,
                  districts: selected.map((s) => s.value),
                })
              }
              styles={districtSelectStyles}
            />
            <p className="text-[11px] opacity-65 mt-1">
              Districts already assigned to another active zone are disabled to
              prevent conflicts.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="label py-1">
                <span className="label-text text-xs font-semibold">
                  Base Rate (৳) *
                </span>
              </label>
              <input
                type="number"
                min={0}
                required
                className="input input-bordered input-sm w-full"
                value={zoneForm.baseRate}
                onChange={(e) =>
                  setZoneForm({ ...zoneForm, baseRate: e.target.value })
                }
              />
            </div>

            <div>
              <label className="label py-1">
                <span className="label-text text-xs font-semibold">
                  Base Weight (g)
                </span>
              </label>
              <input
                type="number"
                min={0}
                required
                className="input input-bordered input-sm w-full"
                value={zoneForm.baseWeightGrams}
                onChange={(e) =>
                  setZoneForm({
                    ...zoneForm,
                    baseWeightGrams: e.target.value,
                  })
                }
              />
            </div>

            <div>
              <label className="label py-1">
                <span className="label-text text-xs font-semibold">
                  Extra Step (g)
                </span>
              </label>
              <input
                type="number"
                min={1}
                required
                className="input input-bordered input-sm w-full"
                value={zoneForm.extraWeightStepGrams}
                onChange={(e) =>
                  setZoneForm({
                    ...zoneForm,
                    extraWeightStepGrams: e.target.value,
                  })
                }
              />
            </div>

            <div>
              <label className="label py-1">
                <span className="label-text text-xs font-semibold">
                  Extra Charge (৳)
                </span>
              </label>
              <input
                type="number"
                min={0}
                required
                className="input input-bordered input-sm w-full"
                value={zoneForm.extraWeightRate}
                onChange={(e) =>
                  setZoneForm({
                    ...zoneForm,
                    extraWeightRate: e.target.value,
                  })
                }
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <label className="label cursor-pointer gap-2">
              <input
                type="checkbox"
                className="toggle toggle-sm toggle-success"
                checked={zoneForm.isActive}
                onChange={(e) =>
                  setZoneForm({ ...zoneForm, isActive: e.target.checked })
                }
              />
              <span className="label-text text-sm font-medium">
                Active Zone
              </span>
            </label>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="btn btn-ghost btn-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn btn-brand-primary btn-sm"
              >
                {isSubmitting && (
                  <span className="loading loading-spinner loading-xs" />
                )}
                {editingZone ? "Update Zone" : "Create Zone"}
              </button>
            </div>
          </div>
        </form>
      </div>
      <div className="modal-backdrop" onClick={onClose} />
    </div>
  );
};

export default ShippingZoneModal;

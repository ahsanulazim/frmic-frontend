"use client";

import { useMemo, useState } from "react";
import { LuCheck, LuScale } from "react-icons/lu";
import type {
  ShippingSettings,
  UpdateShippingSettingsPayload,
} from "@/api/shipping";

interface ShippingSettingsCardProps {
  settings?: ShippingSettings;
  isSaving: boolean;
  onSave: (payload: UpdateShippingSettingsPayload) => void;
}

const ShippingSettingsCard = ({
  settings,
  isSaving,
  onSave,
}: ShippingSettingsCardProps) => {
  const [draft, setDraft] = useState<{
    defaultBaseRate: string;
    defaultBaseWeightGrams: string;
    defaultExtraWeightStepGrams: string;
    defaultExtraWeightRate: string;
  } | null>(null);

  const values = useMemo(() => {
    if (draft) return draft;
    return {
      defaultBaseRate: String(settings?.defaultBaseRate ?? 120),
      defaultBaseWeightGrams: String(settings?.defaultBaseWeightGrams ?? 1000),
      defaultExtraWeightStepGrams: String(
        settings?.defaultExtraWeightStepGrams ?? 1000,
      ),
      defaultExtraWeightRate: String(settings?.defaultExtraWeightRate ?? 20),
    };
  }, [settings, draft]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      defaultBaseRate: Math.max(0, Number(values.defaultBaseRate) || 0),
      defaultBaseWeightGrams: Math.max(
        0,
        Number(values.defaultBaseWeightGrams) || 0,
      ),
      defaultExtraWeightStepGrams: Math.max(
        1,
        Number(values.defaultExtraWeightStepGrams) || 1000,
      ),
      defaultExtraWeightRate: Math.max(
        0,
        Number(values.defaultExtraWeightRate) || 0,
      ),
    });
  };

  return (
    <section className="card bg-base-100 border border-base-300 shadow-sm">
      <div className="card-body">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-base-200">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-brand-primary/10 text-brand-primary">
              <LuScale className="size-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold">
                Default / Outside Zone Fallback Rate
              </h2>
              <p className="text-xs opacity-70">
                Applied automatically to any district not covered by an active
                shipping zone. Products marked with Free Shipping always incur
                ৳0.
              </p>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 pt-3 items-end"
        >
          <div>
            <label className="label py-1">
              <span className="label-text text-xs font-semibold">
                Base Rate (৳)
              </span>
            </label>
            <input
              type="number"
              min={0}
              required
              className="input input-bordered input-sm w-full"
              value={values.defaultBaseRate}
              onChange={(e) =>
                setDraft({ ...values, defaultBaseRate: e.target.value })
              }
            />
          </div>

          <div>
            <label className="label py-1">
              <span className="label-text text-xs font-semibold">
                Base Weight Included (g)
              </span>
            </label>
            <input
              type="number"
              min={0}
              required
              className="input input-bordered input-sm w-full"
              value={values.defaultBaseWeightGrams}
              onChange={(e) =>
                setDraft({ ...values, defaultBaseWeightGrams: e.target.value })
              }
            />
          </div>

          <div>
            <label className="label py-1">
              <span className="label-text text-xs font-semibold">
                Extra Weight Step (g)
              </span>
            </label>
            <input
              type="number"
              min={1}
              required
              className="input input-bordered input-sm w-full"
              value={values.defaultExtraWeightStepGrams}
              onChange={(e) =>
                setDraft({
                  ...values,
                  defaultExtraWeightStepGrams: e.target.value,
                })
              }
            />
          </div>

          <div>
            <label className="label py-1">
              <span className="label-text text-xs font-semibold">
                Extra Charge / Step (৳)
              </span>
            </label>
            <input
              type="number"
              min={0}
              required
              className="input input-bordered input-sm w-full"
              value={values.defaultExtraWeightRate}
              onChange={(e) =>
                setDraft({ ...values, defaultExtraWeightRate: e.target.value })
              }
            />
          </div>

          <div>
            <button
              type="submit"
              disabled={isSaving}
              className="btn btn-brand-primary btn-sm w-full"
            >
              {isSaving ? (
                <span className="loading loading-spinner loading-xs" />
              ) : (
                <LuCheck className="size-4" />
              )}
              Save Fallback Rate
            </button>
          </div>
        </form>
      </div>
    </section>
  );
};

export default ShippingSettingsCard;

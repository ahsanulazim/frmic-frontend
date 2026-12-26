"use client";

import {
  LuMapPin,
  LuPencil,
  LuPlus,
  LuSparkles,
  LuTrash2,
  LuTruck,
} from "react-icons/lu";
import type { ShippingZone } from "@/api/shipping";

interface ShippingZonesTableProps {
  zones: ShippingZone[];
  defaultBaseRate: number;
  isSeeding: boolean;
  onAddZone: () => void;
  onSeedDefaults: () => void;
  onEditZone: (zone: ShippingZone) => void;
  onDeleteZone: (zone: ShippingZone) => void;
  onToggleActive: (zone: ShippingZone) => void;
}

const ShippingZonesTable = ({
  zones,
  defaultBaseRate,
  isSeeding,
  onAddZone,
  onSeedDefaults,
  onEditZone,
  onDeleteZone,
  onToggleActive,
}: ShippingZonesTableProps) => {
  return (
    <section className="card bg-base-100 border border-base-300 shadow-sm">
      <div className="card-body">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-base-200">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-brand-primary/10 text-brand-primary">
              <LuTruck className="size-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Shipping Zones</h2>
              <p className="text-xs opacity-70">
                Configure district-based delivery rates with weight surcharges.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {zones.length === 0 && (
              <button
                type="button"
                onClick={onSeedDefaults}
                disabled={isSeeding}
                className="btn btn-outline btn-sm"
              >
                {isSeeding ? (
                  <span className="loading loading-spinner loading-xs" />
                ) : (
                  <LuSparkles className="size-4" />
                )}
                Add Default BD Zones
              </button>
            )}
            <button
              type="button"
              onClick={onAddZone}
              className="btn btn-brand-primary btn-sm"
            >
              <LuPlus className="size-4" />
              Add Zone
            </button>
          </div>
        </div>

        {zones.length === 0 ? (
          <div className="text-center py-12 space-y-2">
            <LuMapPin className="size-10 mx-auto opacity-30" />
            <p className="font-semibold">No shipping zones configured yet</p>
            <p className="text-xs opacity-70 max-w-md mx-auto">
              All districts currently use the default fallback rate (৳
              {defaultBaseRate}). Click &ldquo;Add Default BD Zones&rdquo; for a
              quick Inside Dhaka &amp; Sub-urban setup, or create a custom zone.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto pt-2">
            <table className="table table-zebra">
              <thead>
                <tr>
                  <th>Zone Name</th>
                  <th>Districts</th>
                  <th>Base Rate</th>
                  <th>Weight Rule</th>
                  <th>Est. Delivery</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {zones.map((zone) => (
                  <tr key={zone._id}>
                    <td className="font-semibold">{zone.name}</td>
                    <td>
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {zone.districts.slice(0, 4).map((d) => (
                          <span key={d} className="badge badge-sm badge-ghost">
                            {d}
                          </span>
                        ))}
                        {zone.districts.length > 4 && (
                          <span className="badge badge-sm badge-outline">
                            +{zone.districts.length - 4} more
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="font-medium">
                      <span className="font-hind-siliguri">৳</span>
                      {zone.baseRate}
                    </td>
                    <td className="text-xs">
                      <div>Up to {zone.baseWeightGrams}g included</div>
                      <div className="opacity-70">
                        {zone.extraWeightRate > 0
                          ? `+৳${zone.extraWeightRate} / ${zone.extraWeightStepGrams}g`
                          : "No extra weight charge"}
                      </div>
                    </td>
                    <td className="text-xs opacity-80">
                      {zone.estimatedDays || "—"}
                    </td>
                    <td>
                      <input
                        type="checkbox"
                        className="toggle toggle-sm toggle-success"
                        checked={zone.isActive}
                        onChange={() => onToggleActive(zone)}
                        aria-label={`Toggle ${zone.name} active`}
                      />
                    </td>
                    <td className="text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEditZone(zone)}
                          className="btn btn-ghost btn-xs"
                          title="Edit zone"
                        >
                          <LuPencil className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteZone(zone)}
                          className="btn btn-ghost btn-xs text-error"
                          title="Delete zone"
                        >
                          <LuTrash2 className="size-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};

export default ShippingZonesTable;

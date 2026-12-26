"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  createShippingZone,
  deleteShippingZone,
  getAdminShippingConfig,
  seedDefaultShippingZones,
  updateShippingSettings,
  updateShippingZone,
  type CreateShippingZonePayload,
  type ShippingZone,
} from "@/api/shipping";
import ShippingSettingsCard from "./ShippingSettingsCard";
import ShippingZoneModal from "./ShippingZoneModal";
import ShippingZonesTable from "./ShippingZonesTable";
import { getShippingErrorMessage } from "./types";

const ShippingRatesManager = () => {
  const queryClient = useQueryClient();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin-shipping-config"],
    queryFn: getAdminShippingConfig,
  });

  const zones = useMemo(() => data?.zones ?? [], [data?.zones]);
  const settings = data?.settings;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingZone, setEditingZone] = useState<ShippingZone | null>(null);

  const invalidateShipping = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-shipping-config"] });
    queryClient.invalidateQueries({ queryKey: ["public-shipping-config"] });
  };

  const updateSettingsMutation = useMutation({
    mutationFn: updateShippingSettings,
    onSuccess: () => {
      toast.success("Fallback shipping settings updated.");
      invalidateShipping();
    },
    onError: (err) =>
      toast.error(getShippingErrorMessage(err, "Failed to update settings.")),
  });

  const createZoneMutation = useMutation({
    mutationFn: createShippingZone,
    onSuccess: () => {
      toast.success("Shipping zone created.");
      closeModal();
      invalidateShipping();
    },
    onError: (err) =>
      toast.error(
        getShippingErrorMessage(err, "Failed to create shipping zone."),
      ),
  });

  const updateZoneMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<CreateShippingZonePayload>;
    }) => updateShippingZone(id, payload),
    onSuccess: () => {
      toast.success("Shipping zone updated.");
      closeModal();
      invalidateShipping();
    },
    onError: (err) =>
      toast.error(
        getShippingErrorMessage(err, "Failed to update shipping zone."),
      ),
  });

  const deleteZoneMutation = useMutation({
    mutationFn: deleteShippingZone,
    onSuccess: () => {
      toast.success("Shipping zone deleted.");
      invalidateShipping();
    },
    onError: (err) =>
      toast.error(
        getShippingErrorMessage(err, "Failed to delete shipping zone."),
      ),
  });

  const seedDefaultsMutation = useMutation({
    mutationFn: seedDefaultShippingZones,
    onSuccess: () => {
      toast.success("Default Bangladesh shipping zones created.");
      invalidateShipping();
    },
    onError: (err) =>
      toast.error(
        getShippingErrorMessage(err, "Failed to seed default zones."),
      ),
  });

  const openCreateModal = () => {
    setEditingZone(null);
    setIsModalOpen(true);
  };

  const openEditModal = (zone: ShippingZone) => {
    setEditingZone(zone);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingZone(null);
  };

  const handleZoneSubmit = (payload: CreateShippingZonePayload) => {
    if (editingZone) {
      updateZoneMutation.mutate({ id: editingZone._id, payload });
    } else {
      createZoneMutation.mutate(payload);
    }
  };

  const handleDelete = (zone: ShippingZone) => {
    if (
      !window.confirm(
        `Delete shipping zone "${zone.name}"? Districts in this zone will fall back to the default rate.`,
      )
    ) {
      return;
    }
    deleteZoneMutation.mutate(zone._id);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <span className="loading loading-spinner loading-lg text-brand-primary" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="alert alert-error">
        <span>Failed to load shipping configuration. Please refresh.</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ShippingSettingsCard
        settings={settings}
        isSaving={updateSettingsMutation.isPending}
        onSave={(payload) => updateSettingsMutation.mutate(payload)}
      />

      <ShippingZonesTable
        zones={zones}
        defaultBaseRate={settings?.defaultBaseRate ?? 120}
        isSeeding={seedDefaultsMutation.isPending}
        onAddZone={openCreateModal}
        onSeedDefaults={() => seedDefaultsMutation.mutate()}
        onEditZone={openEditModal}
        onDeleteZone={handleDelete}
        onToggleActive={(zone) =>
          updateZoneMutation.mutate({
            id: zone._id,
            payload: { isActive: !zone.isActive },
          })
        }
      />

      <ShippingZoneModal
        key={editingZone?._id ?? (isModalOpen ? "create" : "closed")}
        isOpen={isModalOpen}
        editingZone={editingZone}
        zones={zones}
        isSubmitting={
          createZoneMutation.isPending || updateZoneMutation.isPending
        }
        onClose={closeModal}
        onSubmit={handleZoneSubmit}
      />
    </div>
  );
};

export default ShippingRatesManager;

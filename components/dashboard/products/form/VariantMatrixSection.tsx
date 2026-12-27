"use client";

import { useRef, useState } from "react";
import { useFormContext } from "react-hook-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  LuChevronDown,
  LuChevronUp,
  LuLayers,
  LuPlus,
  LuTrash2,
  LuUpload,
  LuWand,
  LuX,
} from "react-icons/lu";
import { toast } from "sonner";
import {
  addAttributeTerm,
  createAttribute,
  getAllAttributes,
  type AttributeType,
} from "@/api/attributes";
import { uploadImageToCloudinary } from "@/api/products";
import type { ProductFormValues } from "@/schema/productSchema";

const VariantMatrixSection = () => {
  const queryClient = useQueryClient();
  const {
    watch,
    setValue,
    register,
    formState: { errors },
  } = useFormContext<ProductFormValues>();

  const hasVariants = watch("hasVariants");
  const variantOptions = watch("variantOptions") ?? [];
  const variants = watch("variants") ?? [];
  const basePrice = watch("regularPrice") || 0;
  const baseSalePrice = watch("salePrice");
  const baseSku = watch("sku") || "FRM";
  const images = watch("images") ?? [];

  const [activeTab, setActiveTab] = useState<"attributes" | "variations">(
    "attributes",
  );
  const [selectedGlobalAttrId, setSelectedGlobalAttrId] = useState("");
  const [showQuickAttr, setShowQuickAttr] = useState(false);
  const [quickAttrName, setQuickAttrName] = useState("");
  const [quickAttrType, setQuickAttrType] = useState<AttributeType>("text");

  // Quick-add term per attribute index
  const [quickTermLabel, setQuickTermLabel] = useState<Record<number, string>>(
    {},
  );
  const [quickTermColor, setQuickTermColor] = useState<Record<number, string>>(
    {},
  );
  const [quickTermImage, setQuickTermImage] = useState<Record<number, string>>(
    {},
  );
  const [uploadingTermIdx, setUploadingTermIdx] = useState<number | null>(null);
  const termFileInputRef = useRef<HTMLInputElement | null>(null);
  const activeUploadIdxRef = useRef<number | null>(null);

  // Accordion state
  const [expandedIndices, setExpandedIndices] = useState<Record<number, boolean>>(
    {},
  );

  // Bulk apply state
  const [bulkAction, setBulkAction] = useState<
    "regularPrice" | "salePrice" | "stock"
  >("regularPrice");
  const [bulkValue, setBulkValue] = useState("");

  const { data: globalAttributes = [] } = useQuery({
    queryKey: ["attributes"],
    queryFn: getAllAttributes,
  });

  const createGlobalAttrMutation = useMutation({
    mutationFn: () =>
      createAttribute({
        name: quickAttrName.trim(),
        type: quickAttrType,
        terms: [],
      }),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ["attributes"] });
      setValue(
        "variantOptions",
        [
          ...variantOptions,
          {
            attributeId: created._id,
            name: created.name,
            type: created.type,
            usedForVariations: true,
            values: [],
            terms: [],
          },
        ],
        { shouldDirty: true },
      );
      setQuickAttrName("");
      setQuickAttrType("text");
      setShowQuickAttr(false);
      toast.success(`Global attribute "${created.name}" created & added`);
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message || "Failed to create attribute",
      );
    },
  });

  const addSelectedGlobalAttr = () => {
    if (!selectedGlobalAttrId) return;
    const found = globalAttributes.find((a) => a._id === selectedGlobalAttrId);
    if (!found) return;

    if (
      variantOptions.some(
        (o) =>
          o.attributeId === found._id ||
          o.name.toLowerCase() === found.name.toLowerCase(),
      )
    ) {
      toast.info(`"${found.name}" is already added to this product`);
      return;
    }

    setValue(
      "variantOptions",
      [
        ...variantOptions,
        {
          attributeId: found._id,
          name: found.name,
          type: found.type,
          usedForVariations: true,
          values: [],
          terms: [],
        },
      ],
      { shouldDirty: true },
    );
    setSelectedGlobalAttrId("");
  };

  const addCustomAttribute = () => {
    setValue(
      "variantOptions",
      [
        ...variantOptions,
        {
          name: "",
          type: "text",
          usedForVariations: true,
          values: [],
          terms: [],
        },
      ],
      { shouldDirty: true },
    );
  };

  const toggleTermOnOption = (
    optIdx: number,
    term: { label: string; colorHex?: string; imageUrl?: string },
  ) => {
    const opt = variantOptions[optIdx];
    if (!opt) return;

    const currentValues = opt.values ?? [];
    const currentTerms = opt.terms ?? [];
    const exists = currentValues.includes(term.label);

    const nextValues = exists
      ? currentValues.filter((v) => v !== term.label)
      : [...currentValues, term.label];

    const nextTerms = exists
      ? currentTerms.filter((t) => t.label !== term.label)
      : [
          ...currentTerms,
          {
            label: term.label,
            colorHex: term.colorHex || "",
            imageUrl: term.imageUrl || "",
          },
        ];

    const updated = variantOptions.map((item, idx) =>
      idx === optIdx ? { ...item, values: nextValues, terms: nextTerms } : item,
    );
    setValue("variantOptions", updated, { shouldDirty: true });
  };

  const selectAllGlobalTerms = (optIdx: number, globalAttrId?: string) => {
    const globalAttr = globalAttributes.find((a) => a._id === globalAttrId);
    if (!globalAttr) return;
    const updated = variantOptions.map((item, idx) =>
      idx === optIdx
        ? {
            ...item,
            values: globalAttr.terms.map((t) => t.label),
            terms: globalAttr.terms.map((t) => ({
              label: t.label,
              colorHex: t.colorHex || "",
              imageUrl: t.imageUrl || "",
            })),
          }
        : item,
    );
    setValue("variantOptions", updated, { shouldDirty: true });
  };

  const handleQuickAddTerm = async (optIdx: number) => {
    const opt = variantOptions[optIdx];
    const label = (quickTermLabel[optIdx] || "").trim();
    if (!opt || !label) return;

    const colorHex = quickTermColor[optIdx] || "#1a1a1a";
    const imageUrl = quickTermImage[optIdx] || "";

    if (opt.attributeId) {
      try {
        await addAttributeTerm(opt.attributeId, {
          label,
          colorHex: opt.type === "color" ? colorHex : "",
          imageUrl: opt.type === "image" ? imageUrl : "",
        });
        queryClient.invalidateQueries({ queryKey: ["attributes"] });
        toast.success(`Saved "${label}" to global ${opt.name}`);
      } catch (err: any) {
        toast.error(err?.response?.data?.message || "Failed to save term");
        return;
      }
    }

    if (!(opt.values ?? []).includes(label)) {
      toggleTermOnOption(optIdx, { label, colorHex, imageUrl });
    }

    setQuickTermLabel((prev) => ({ ...prev, [optIdx]: "" }));
    setQuickTermImage((prev) => ({ ...prev, [optIdx]: "" }));
  };

  const handleTermImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    const optIdx = activeUploadIdxRef.current;
    e.target.value = "";
    if (!file || optIdx === null) return;

    setUploadingTermIdx(optIdx);
    try {
      const res = await uploadImageToCloudinary(file, {
        folder: "framic/attributes",
      });
      setQuickTermImage((prev) => ({ ...prev, [optIdx]: res.url }));
      toast.success("Swatch image uploaded");
    } catch {
      toast.error("Failed to upload swatch");
    } finally {
      setUploadingTermIdx(null);
    }
  };

  const generateAllVariations = () => {
    const variationAttrs = variantOptions.filter(
      (o) => o.usedForVariations !== false && o.name.trim() && o.values.length > 0,
    );

    if (variationAttrs.length === 0) {
      toast.error(
        'Select at least one attribute with terms and "Used for variations" checked',
      );
      return;
    }

    const combinations = variationAttrs.reduce<Record<string, string>[]>(
      (acc, opt) => {
        const next: Record<string, string>[] = [];
        acc.forEach((combo) => {
          opt.values.forEach((val) => {
            next.push({ ...combo, [opt.name.trim()]: val });
          });
        });
        return next;
      },
      [{}],
    );

    const nextVariants = combinations.map((combo) => {
      const comboKey = JSON.stringify(
        Object.keys(combo)
          .sort()
          .reduce<Record<string, string>>((acc, k) => {
            acc[k] = combo[k];
            return acc;
          }, {}),
      );

      const existing = variants.find((v) => {
        const existingKey = JSON.stringify(
          Object.keys(v.options)
            .sort()
            .reduce<Record<string, string>>((acc, k) => {
              acc[k] = v.options[k];
              return acc;
            }, {}),
        );
        return existingKey === comboKey;
      });

      if (existing) return existing;

      const suffix = Object.values(combo)
        .map((v) => v.replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 4))
        .join("-");

      return {
        sku: `${baseSku.toUpperCase()}-${suffix}`,
        options: combo,
        regularPrice: basePrice || 0,
        salePrice: baseSalePrice,
        stock: undefined,
        image: images[0]?.url || "",
        dimensions: {},
        description: "",
        isActive: true,
      };
    });

    setValue("variants", nextVariants, { shouldDirty: true });
    setActiveTab("variations");
    toast.success(`Generated ${nextVariants.length} variations`);
  };

  const applyBulkAction = () => {
    if (variants.length === 0 || bulkValue === "") return;
    const num = Number(bulkValue);
    if (Number.isNaN(num) || num < 0) return;

    const updated = variants.map((v) => ({
      ...v,
      [bulkAction]: num,
    }));
    setValue("variants", updated, { shouldDirty: true });
    setBulkValue("");
    toast.success("Bulk update applied to all variations");
  };

  const toggleExpandAll = (expand: boolean) => {
    const next: Record<number, boolean> = {};
    variants.forEach((_, idx) => {
      next[idx] = expand;
    });
    setExpandedIndices(next);
  };

  return (
    <div className="card bg-base-100 border border-base-300">
      <div className="card-body p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <LuLayers className="w-5 h-5 text-brand-primary" />
            <div>
              <h2 className="font-bold text-base">
                Product Data: Attributes & Variations
              </h2>
              <p className="text-xs opacity-70">
                Assign global attributes (Size, Frame Color, Finish) and
                configure expandable variations
              </p>
            </div>
          </div>

          <label className="label cursor-pointer gap-2 py-0">
            <input
              type="checkbox"
              className="toggle toggle-sm toggle-primary"
              {...register("hasVariants")}
            />
            <span className="label-text text-xs font-medium">
              Variable Product
            </span>
          </label>
        </div>

        {hasVariants && (
          <div className="space-y-4 pt-2 border-t border-base-200">
            {/* WooCommerce-style Tabs */}
            <div role="tablist" className="tabs tabs-boxed bg-base-200/70 p-1">
              <button
                type="button"
                role="tab"
                onClick={() => setActiveTab("attributes")}
                className={`tab tab-sm flex-1 ${
                  activeTab === "attributes" ? "tab-active font-semibold" : ""
                }`}
              >
                1. Attributes ({variantOptions.length})
              </button>
              <button
                type="button"
                role="tab"
                onClick={() => setActiveTab("variations")}
                className={`tab tab-sm flex-1 ${
                  activeTab === "variations" ? "tab-active font-semibold" : ""
                }`}
              >
                2. Variations ({variants.length})
              </button>
            </div>

            {/* TAB 1: ATTRIBUTES */}
            {activeTab === "attributes" && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={selectedGlobalAttrId}
                    onChange={(e) => setSelectedGlobalAttrId(e.target.value)}
                    className="select select-sm select-bordered flex-1 min-w-[200px]"
                  >
                    <option value="">Select a global attribute...</option>
                    {globalAttributes.map((attr) => (
                      <option key={attr._id} value={attr._id}>
                        {attr.name} ({attr.type} • {attr.terms.length} terms)
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={addSelectedGlobalAttr}
                    disabled={!selectedGlobalAttrId}
                    className="btn btn-sm btn-brand-primary"
                  >
                    Add
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowQuickAttr((prev) => !prev)}
                    className="btn btn-sm btn-outline gap-1"
                  >
                    <LuPlus className="w-3.5 h-3.5" /> New Global Attribute
                  </button>
                  <button
                    type="button"
                    onClick={addCustomAttribute}
                    className="btn btn-sm btn-ghost"
                  >
                    + Custom
                  </button>
                </div>

                {/* Inline Quick-Create Global Attribute */}
                {showQuickAttr && (
                  <div className="p-3 rounded-box bg-base-200/70 border border-base-300 flex flex-wrap items-end gap-2">
                    <div className="flex-1 min-w-[160px]">
                      <label className="text-[11px] opacity-70 block mb-0.5">
                        Global Attribute Name
                      </label>
                      <input
                        type="text"
                        value={quickAttrName}
                        onChange={(e) => setQuickAttrName(e.target.value)}
                        placeholder="e.g. Glass Type"
                        className="input input-xs input-bordered w-full"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] opacity-70 block mb-0.5">
                        Type
                      </label>
                      <select
                        value={quickAttrType}
                        onChange={(e) =>
                          setQuickAttrType(e.target.value as AttributeType)
                        }
                        className="select select-xs select-bordered"
                      >
                        <option value="text">Text</option>
                        <option value="color">Color Swatch</option>
                        <option value="image">Image Swatch</option>
                      </select>
                    </div>
                    <button
                      type="button"
                      onClick={() => createGlobalAttrMutation.mutate()}
                      disabled={
                        !quickAttrName.trim() ||
                        createGlobalAttrMutation.isPending
                      }
                      className="btn btn-xs btn-brand-primary"
                    >
                      Save & Add
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowQuickAttr(false)}
                      className="btn btn-xs btn-ghost"
                    >
                      Cancel
                    </button>
                  </div>
                )}

                {/* Assigned Attributes List */}
                <input
                  ref={termFileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleTermImageUpload}
                />

                {variantOptions.length === 0 ? (
                  <p className="text-xs opacity-60 py-4 text-center">
                    No attributes added yet. Select a global attribute above or
                    create a new one.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {variantOptions.map((opt, optIdx) => {
                      const globalMatch = globalAttributes.find(
                        (a) => a._id === opt.attributeId,
                      );

                      return (
                        <div
                          key={optIdx}
                          className="p-4 rounded-box bg-base-200/40 border border-base-300 space-y-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2 flex-1">
                              {opt.attributeId ? (
                                <span className="font-semibold text-sm">
                                  {opt.name}
                                </span>
                              ) : (
                                <input
                                  type="text"
                                  value={opt.name}
                                  onChange={(e) => {
                                    const updated = variantOptions.map(
                                      (item, i) =>
                                        i === optIdx
                                          ? { ...item, name: e.target.value }
                                          : item,
                                    );
                                    setValue("variantOptions", updated, {
                                      shouldDirty: true,
                                    });
                                  }}
                                  placeholder="Custom attribute name"
                                  className="input input-xs input-bordered max-w-xs"
                                />
                              )}
                              <span className="badge badge-xs badge-outline capitalize">
                                {opt.type || "text"}
                              </span>
                            </div>

                            <div className="flex items-center gap-3">
                              <label className="label cursor-pointer gap-1.5 py-0">
                                <input
                                  type="checkbox"
                                  className="checkbox checkbox-xs checkbox-primary"
                                  checked={opt.usedForVariations !== false}
                                  onChange={(e) => {
                                    const updated = variantOptions.map(
                                      (item, i) =>
                                        i === optIdx
                                          ? {
                                              ...item,
                                              usedForVariations:
                                                e.target.checked,
                                            }
                                          : item,
                                    );
                                    setValue("variantOptions", updated, {
                                      shouldDirty: true,
                                    });
                                  }}
                                />
                                <span className="label-text text-xs">
                                  Used for variations
                                </span>
                              </label>

                              <button
                                type="button"
                                onClick={() =>
                                  setValue(
                                    "variantOptions",
                                    variantOptions.filter(
                                      (_, i) => i !== optIdx,
                                    ),
                                    { shouldDirty: true },
                                  )
                                }
                                className="btn btn-xs btn-ghost text-error"
                              >
                                <LuTrash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Global Terms Picker */}
                          {globalMatch && globalMatch.terms.length > 0 && (
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between text-[11px] opacity-70">
                                <span>Click terms to select/deselect:</span>
                                <div className="flex gap-2">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      selectAllGlobalTerms(
                                        optIdx,
                                        opt.attributeId,
                                      )
                                    }
                                    className="link"
                                  >
                                    Select all
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const updated = variantOptions.map(
                                        (item, i) =>
                                          i === optIdx
                                            ? { ...item, values: [], terms: [] }
                                            : item,
                                      );
                                      setValue("variantOptions", updated, {
                                        shouldDirty: true,
                                      });
                                    }}
                                    className="link"
                                  >
                                    Clear
                                  </button>
                                </div>
                              </div>

                              <div className="flex flex-wrap gap-1.5">
                                {globalMatch.terms.map((t, tIdx) => {
                                  const selected = (opt.values ?? []).includes(
                                    t.label,
                                  );
                                  return (
                                    <button
                                      key={t._id || tIdx}
                                      type="button"
                                      onClick={() =>
                                        toggleTermOnOption(optIdx, t)
                                      }
                                      className={`badge badge-sm cursor-pointer gap-1.5 py-2.5 transition-colors ${
                                        selected
                                          ? "badge-primary"
                                          : "badge-outline opacity-75 hover:opacity-100"
                                      }`}
                                    >
                                      {globalMatch.type === "color" &&
                                        t.colorHex && (
                                          <span
                                            className="w-2.5 h-2.5 rounded-full border border-white/40"
                                            style={{
                                              backgroundColor: t.colorHex,
                                            }}
                                          />
                                        )}
                                      {globalMatch.type === "image" &&
                                        t.imageUrl && (
                                          /* eslint-disable-next-line @next/next/no-img-element */
                                          <img
                                            src={t.imageUrl}
                                            alt={t.label}
                                            className="w-3 h-3 rounded-full object-cover"
                                          />
                                        )}
                                      {t.label}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {/* Selected terms for custom attribute */}
                          {!globalMatch && (opt.values ?? []).length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                              {(opt.values ?? []).map((val, vIdx) => (
                                <span
                                  key={`${val}-${vIdx}`}
                                  className="badge badge-sm badge-neutral gap-1 py-2.5"
                                >
                                  {val}
                                  <button
                                    type="button"
                                    onClick={() =>
                                      toggleTermOnOption(optIdx, { label: val })
                                    }
                                    className="hover:text-error"
                                  >
                                    <LuX className="w-3 h-3" />
                                  </button>
                                </span>
                              ))}
                            </div>
                          )}

                          {/* Quick-Add Term */}
                          <div className="flex flex-wrap items-center gap-1.5 pt-1">
                            <input
                              type="text"
                              value={quickTermLabel[optIdx] ?? ""}
                              onChange={(e) =>
                                setQuickTermLabel((prev) => ({
                                  ...prev,
                                  [optIdx]: e.target.value,
                                }))
                              }
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  handleQuickAddTerm(optIdx);
                                }
                              }}
                              placeholder={
                                opt.attributeId
                                  ? `Quick-add new ${opt.name} term...`
                                  : "Add value & press Enter"
                              }
                              className="input input-xs input-bordered flex-1 min-w-[160px]"
                            />

                            {opt.type === "color" && (
                              <input
                                type="color"
                                value={quickTermColor[optIdx] || "#1a1a1a"}
                                onChange={(e) =>
                                  setQuickTermColor((prev) => ({
                                    ...prev,
                                    [optIdx]: e.target.value,
                                  }))
                                }
                                className="w-7 h-6 rounded cursor-pointer border border-base-300"
                                title="Pick swatch color"
                              />
                            )}

                            {opt.type === "image" && (
                              <button
                                type="button"
                                onClick={() => {
                                  activeUploadIdxRef.current = optIdx;
                                  termFileInputRef.current?.click();
                                }}
                                disabled={uploadingTermIdx === optIdx}
                                className="btn btn-xs btn-outline gap-1"
                              >
                                {uploadingTermIdx === optIdx ? (
                                  <span className="loading loading-spinner loading-xs" />
                                ) : (
                                  <LuUpload className="w-3 h-3" />
                                )}
                                {quickTermImage[optIdx] ? "Uploaded" : "Swatch"}
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleQuickAddTerm(optIdx)}
                              className="btn btn-xs btn-outline"
                            >
                              + Add Term
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {variantOptions.length > 0 && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={generateAllVariations}
                      className="btn btn-sm btn-brand-secondary gap-1.5"
                    >
                      <LuWand className="w-4 h-4" /> Generate Variations
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: VARIATIONS (ACCORDION) */}
            {activeTab === "variations" && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-box bg-base-200/60 border border-base-300">
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={bulkAction}
                      onChange={(e) => setBulkAction(e.target.value as any)}
                      className="select select-xs select-bordered"
                    >
                      <option value="regularPrice">Set Regular Price (৳)</option>
                      <option value="salePrice">Set Sale Price (৳)</option>
                      <option value="stock">Set Stock</option>
                    </select>
                    <input
                      type="number"
                      min={0}
                      value={bulkValue}
                      onChange={(e) => setBulkValue(e.target.value)}
                      placeholder="Value"
                      className="input input-xs input-bordered w-24"
                    />
                    <button
                      type="button"
                      onClick={applyBulkAction}
                      disabled={variants.length === 0 || bulkValue === ""}
                      className="btn btn-xs btn-neutral"
                    >
                      Apply
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleExpandAll(true)}
                      className="btn btn-xs btn-ghost"
                    >
                      Expand all
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleExpandAll(false)}
                      className="btn btn-xs btn-ghost"
                    >
                      Collapse all
                    </button>
                    <button
                      type="button"
                      onClick={generateAllVariations}
                      className="btn btn-xs btn-brand-secondary gap-1"
                    >
                      <LuWand className="w-3 h-3" /> Regenerate
                    </button>
                  </div>
                </div>

                {variants.length === 0 ? (
                  <div className="py-8 text-center space-y-2">
                    <p className="text-xs opacity-60">
                      No variations generated yet.
                    </p>
                    <button
                      type="button"
                      onClick={generateAllVariations}
                      className="btn btn-sm btn-brand-secondary gap-1.5"
                    >
                      <LuWand className="w-4 h-4" /> Generate All Variations
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {variants.map((variant, idx) => {
                      const isExpanded = !!expandedIndices[idx];

                      return (
                        <div
                          key={idx}
                          className={`border rounded-box overflow-hidden transition-colors ${
                            variant.isActive
                              ? "border-base-300 bg-base-100"
                              : "border-base-300 bg-base-200/40 opacity-75"
                          }`}
                        >
                          {/* Accordion Header */}
                          <div
                            onClick={() =>
                              setExpandedIndices((prev) => ({
                                ...prev,
                                [idx]: !prev[idx],
                              }))
                            }
                            className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 cursor-pointer hover:bg-base-200/40"
                          >
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs font-mono opacity-60">
                                #{idx + 1}
                              </span>
                              {Object.entries(variant.options).map(([k, v]) => (
                                <span
                                  key={k}
                                  className="badge badge-sm badge-outline gap-1"
                                >
                                  <span className="opacity-60">{k}:</span> {v}
                                </span>
                              ))}
                              {!variant.isActive && (
                                <span className="badge badge-xs badge-ghost">
                                  Disabled
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-3">
                              <span className="text-xs font-semibold text-brand-primary">
                                ৳{(variant.salePrice ?? variant.regularPrice ?? 0).toLocaleString()}
                              </span>
                              <span className="text-xs opacity-70">
                                Stock:{" "}
                                {typeof variant.stock === "number"
                                  ? variant.stock
                                  : "Unlimited"}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setValue(
                                    "variants",
                                    variants.filter((_, vIdx) => vIdx !== idx),
                                    { shouldDirty: true },
                                  );
                                }}
                                className="btn btn-xs btn-ghost text-error"
                                title="Remove Variation"
                              >
                                <LuTrash2 className="w-3.5 h-3.5" />
                              </button>
                              {isExpanded ? (
                                <LuChevronUp className="w-4 h-4 opacity-60" />
                              ) : (
                                <LuChevronDown className="w-4 h-4 opacity-60" />
                              )}
                            </div>
                          </div>

                          {/* Accordion Body */}
                          {isExpanded && (
                            <div className="p-4 border-t border-base-200 bg-base-200/20 space-y-4">
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-start">
                                {/* Variation Image */}
                                <div>
                                  <label className="label py-1">
                                    <span className="label-text text-xs font-medium">
                                      Variation Image
                                    </span>
                                  </label>
                                  <div className="flex items-center gap-2">
                                    <div className="w-12 h-12 rounded border border-base-300 bg-base-200 overflow-hidden shrink-0 flex items-center justify-center">
                                      {variant.image ? (
                                        /* eslint-disable-next-line @next/next/no-img-element */
                                        <img
                                          src={variant.image}
                                          alt="Variant"
                                          className="w-full h-full object-cover"
                                        />
                                      ) : (
                                        <span className="text-[10px] opacity-40">
                                          None
                                        </span>
                                      )}
                                    </div>
                                    <select
                                      className="select select-xs select-bordered w-full"
                                      {...register(`variants.${idx}.image`)}
                                    >
                                      <option value="">Default Product Image</option>
                                      {images.map((img, i) => (
                                        <option key={i} value={img.url}>
                                          Gallery Image #{i + 1}
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                </div>

                                {/* SKU */}
                                <div>
                                  <label className="label py-1">
                                    <span className="label-text text-xs font-medium">
                                      Variation SKU *
                                    </span>
                                  </label>
                                  <input
                                    type="text"
                                    className="input input-sm input-bordered w-full"
                                    {...register(`variants.${idx}.sku`)}
                                  />
                                </div>

                                {/* Enabled Toggle */}
                                <div className="pt-6">
                                  <label className="label cursor-pointer justify-start gap-2">
                                    <input
                                      type="checkbox"
                                      className="checkbox checkbox-sm checkbox-primary"
                                      {...register(`variants.${idx}.isActive`)}
                                    />
                                    <span className="label-text text-xs font-medium">
                                      Enabled (Available for purchase)
                                    </span>
                                  </label>
                                </div>
                              </div>

                              {/* Pricing & Stock */}
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                <div>
                                  <label className="label py-1">
                                    <span className="label-text text-xs font-medium">
                                      Regular Price (৳) *
                                    </span>
                                  </label>
                                  <input
                                    type="number"
                                    min={0}
                                    className="input input-sm input-bordered w-full"
                                    {...register(
                                      `variants.${idx}.regularPrice`,
                                      { valueAsNumber: true },
                                    )}
                                  />
                                </div>
                                <div>
                                  <label className="label py-1">
                                    <span className="label-text text-xs font-medium">
                                      Sale Price (৳)
                                    </span>
                                  </label>
                                  <input
                                    type="number"
                                    min={0}
                                    placeholder="Optional"
                                    className="input input-sm input-bordered w-full"
                                    {...register(`variants.${idx}.salePrice`, {
                                      setValueAs: (v) =>
                                        v === "" ||
                                        v === null ||
                                        Number.isNaN(Number(v))
                                          ? undefined
                                          : Number(v),
                                    })}
                                  />
                                </div>
                                <div>
                                  <label className="label py-1">
                                    <span className="label-text text-xs font-medium">
                                      Cost Price (৳)
                                    </span>
                                  </label>
                                  <input
                                    type="number"
                                    min={0}
                                    placeholder="Optional"
                                    className="input input-sm input-bordered w-full"
                                    {...register(`variants.${idx}.costPrice`, {
                                      setValueAs: (v) =>
                                        v === "" ||
                                        v === null ||
                                        Number.isNaN(Number(v))
                                          ? undefined
                                          : Number(v),
                                    })}
                                  />
                                </div>
                                <div>
                                  <label className="label py-1">
                                    <span className="label-text text-xs font-medium">
                                      Stock
                                    </span>
                                  </label>
                                  <input
                                    type="number"
                                    min={0}
                                    placeholder="Unlimited"
                                    className="input input-sm input-bordered w-full"
                                    {...register(`variants.${idx}.stock`, {
                                      setValueAs: (v) =>
                                        v === "" ||
                                        v === undefined ||
                                        v === null ||
                                        Number.isNaN(Number(v))
                                          ? undefined
                                          : Number(v),
                                    })}
                                  />
                                </div>
                              </div>

                              {/* Weight & Dimensions */}
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                <div>
                                  <label className="label py-1">
                                    <span className="label-text text-xs">
                                      Weight (g)
                                    </span>
                                  </label>
                                  <input
                                    type="number"
                                    min={0}
                                    placeholder="e.g. 650"
                                    className="input input-xs input-bordered w-full"
                                    {...register(
                                      `variants.${idx}.weightGrams`,
                                      {
                                        setValueAs: (v) =>
                                          v === "" ||
                                          v === null ||
                                          Number.isNaN(Number(v))
                                            ? undefined
                                            : Number(v),
                                      },
                                    )}
                                  />
                                </div>
                                <div>
                                  <label className="label py-1">
                                    <span className="label-text text-xs">
                                      Length (cm)
                                    </span>
                                  </label>
                                  <input
                                    type="number"
                                    min={0}
                                    placeholder="L"
                                    className="input input-xs input-bordered w-full"
                                    {...register(
                                      `variants.${idx}.dimensions.length`,
                                      {
                                        setValueAs: (v) =>
                                          v === "" ||
                                          v === null ||
                                          Number.isNaN(Number(v))
                                            ? undefined
                                            : Number(v),
                                      },
                                    )}
                                  />
                                </div>
                                <div>
                                  <label className="label py-1">
                                    <span className="label-text text-xs">
                                      Width (cm)
                                    </span>
                                  </label>
                                  <input
                                    type="number"
                                    min={0}
                                    placeholder="W"
                                    className="input input-xs input-bordered w-full"
                                    {...register(
                                      `variants.${idx}.dimensions.width`,
                                      {
                                        setValueAs: (v) =>
                                          v === "" ||
                                          v === null ||
                                          Number.isNaN(Number(v))
                                            ? undefined
                                            : Number(v),
                                      },
                                    )}
                                  />
                                </div>
                                <div>
                                  <label className="label py-1">
                                    <span className="label-text text-xs">
                                      Height (cm)
                                    </span>
                                  </label>
                                  <input
                                    type="number"
                                    min={0}
                                    placeholder="H"
                                    className="input input-xs input-bordered w-full"
                                    {...register(
                                      `variants.${idx}.dimensions.height`,
                                      {
                                        setValueAs: (v) =>
                                          v === "" ||
                                          v === null ||
                                          Number.isNaN(Number(v))
                                            ? undefined
                                            : Number(v),
                                      },
                                    )}
                                  />
                                </div>
                              </div>

                              {/* Variation Description */}
                              <div>
                                <label className="label py-1">
                                  <span className="label-text text-xs font-medium">
                                    Variation Description (Optional)
                                  </span>
                                </label>
                                <textarea
                                  rows={2}
                                  placeholder="Specific notes for this variation (e.g. Solid Oak frame with 2mm acrylic glass)..."
                                  className="textarea textarea-xs textarea-bordered w-full"
                                  {...register(`variants.${idx}.description`)}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {errors.variants?.message && (
              <p className="text-error text-xs">{errors.variants.message}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default VariantMatrixSection;

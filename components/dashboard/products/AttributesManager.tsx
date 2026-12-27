"use client";

import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  LuPalette,
  LuPencil,
  LuPlus,
  LuTag,
  LuTrash2,
  LuUpload,
  LuX,
} from "react-icons/lu";
import { toast } from "sonner";
import {
  createAttribute,
  deleteAttribute,
  getAllAttributes,
  updateAttribute,
  type AttributeTerm,
  type AttributeType,
  type GlobalAttribute,
} from "@/api/attributes";
import { uploadImageToCloudinary } from "@/api/products";

const AttributesManager = () => {
  const queryClient = useQueryClient();
  const swatchInputRef = useRef<HTMLInputElement | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [type, setType] = useState<AttributeType>("text");
  const [terms, setTerms] = useState<AttributeTerm[]>([]);

  const [termLabel, setTermLabel] = useState("");
  const [termColorHex, setTermColorHex] = useState("#1a1a1a");
  const [termImageUrl, setTermImageUrl] = useState("");
  const [termPublicId, setTermPublicId] = useState("");
  const [uploadingSwatch, setUploadingSwatch] = useState(false);

  const { data: attributes = [], isLoading } = useQuery({
    queryKey: ["attributes"],
    queryFn: getAllAttributes,
  });

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setType("text");
    setTerms([]);
    setTermLabel("");
    setTermColorHex("#1a1a1a");
    setTermImageUrl("");
    setTermPublicId("");
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!name.trim()) {
        throw new Error("Attribute name is required");
      }
      if (editingId) {
        return updateAttribute(editingId, { name: name.trim(), type, terms });
      }
      return createAttribute({ name: name.trim(), type, terms });
    },
    onSuccess: () => {
      toast.success(
        editingId
          ? "Attribute updated successfully"
          : "Attribute created successfully",
      );
      queryClient.invalidateQueries({ queryKey: ["attributes"] });
      resetForm();
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to save attribute",
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteAttribute,
    onSuccess: () => {
      toast.success("Attribute deleted");
      queryClient.invalidateQueries({ queryKey: ["attributes"] });
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Failed to delete attribute");
    },
  });

  const handleUploadSwatch = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploadingSwatch(true);
    try {
      const res = await uploadImageToCloudinary(file, {
        folder: "framic/attributes",
      });
      setTermImageUrl(res.url);
      setTermPublicId(res.publicId);
      toast.success("Swatch image uploaded");
    } catch {
      toast.error("Failed to upload swatch image");
    } finally {
      setUploadingSwatch(false);
    }
  };

  const handleAddTerm = () => {
    const label = termLabel.trim();
    if (!label) {
      toast.error("Enter a term label");
      return;
    }
    if (terms.some((t) => t.label.toLowerCase() === label.toLowerCase())) {
      toast.info(`"${label}" is already in the list`);
      return;
    }

    setTerms((prev) => [
      ...prev,
      {
        label,
        colorHex: type === "color" ? termColorHex : "",
        imageUrl: type === "image" ? termImageUrl : "",
        publicId: type === "image" ? termPublicId : "",
      },
    ]);
    setTermLabel("");
    setTermImageUrl("");
    setTermPublicId("");
  };

  const startEditing = (attr: GlobalAttribute) => {
    setEditingId(attr._id);
    setName(attr.name);
    setType(attr.type);
    setTerms(attr.terms || []);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Create / Edit Form */}
      <div className="lg:col-span-5 card bg-base-100 border border-base-300">
        <div className="card-body p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base flex items-center gap-2">
              <LuPalette className="w-4 h-4 text-brand-primary" />
              {editingId ? "Edit Attribute" : "Add New Attribute"}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="btn btn-xs btn-ghost"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <div>
            <label className="label py-1">
              <span className="label-text text-xs font-medium">
                Attribute Name *
              </span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Size, Frame Color, Paper Finish"
              className="input input-sm input-bordered w-full"
            />
          </div>

          <div>
            <label className="label py-1">
              <span className="label-text text-xs font-medium">
                Display Type
              </span>
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as AttributeType)}
              className="select select-sm select-bordered w-full"
            >
              <option value="text">Text / Button Label</option>
              <option value="color">Color Swatch (Hex)</option>
              <option value="image">Image Swatch (Texture / Frame)</option>
            </select>
          </div>

          {/* Add Terms */}
          <div className="p-3 rounded-box bg-base-200/60 border border-base-300 space-y-3">
            <span className="text-xs font-semibold block">
              Attribute Terms ({terms.length})
            </span>

            <div className="space-y-2">
              <input
                type="text"
                value={termLabel}
                onChange={(e) => setTermLabel(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddTerm();
                  }
                }}
                placeholder="Term label (e.g. A4, Matte Black, Oak)"
                className="input input-sm input-bordered w-full"
              />

              {type === "color" && (
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={termColorHex}
                    onChange={(e) => setTermColorHex(e.target.value)}
                    className="size-8 rounded cursor-pointer border border-base-300"
                  />
                  <input
                    type="text"
                    value={termColorHex}
                    onChange={(e) => setTermColorHex(e.target.value)}
                    placeholder="#1a1a1a"
                    className="input input-xs input-bordered flex-1"
                  />
                </div>
              )}

              {type === "image" && (
                <div className="flex items-center gap-2">
                  {termImageUrl && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={termImageUrl}
                      alt="Swatch"
                      className="w-8 h-8 rounded object-cover border border-base-300"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => swatchInputRef.current?.click()}
                    disabled={uploadingSwatch}
                    className="btn btn-xs btn-outline gap-1"
                  >
                    {uploadingSwatch ? (
                      <span className="loading loading-spinner" />
                    ) : (
                      <LuUpload />
                    )}
                    {termImageUrl ? "Change Swatch" : "Upload Swatch"}
                  </button>
                  <input
                    ref={swatchInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleUploadSwatch}
                  />
                </div>
              )}

              <button
                type="button"
                onClick={handleAddTerm}
                className="btn btn-sm btn-success w-full"
              >
                <LuPlus /> Add Term
              </button>
            </div>

            {terms.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {terms.map((t, idx) => (
                  <span key={`${t.label}-${idx}`} className="badge">
                    {type === "color" && t.colorHex && (
                      <span
                        className="w-3 h-3 rounded-full border border-white/40"
                        style={{ backgroundColor: t.colorHex }}
                      />
                    )}
                    {type === "image" && t.imageUrl && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={t.imageUrl}
                        alt={t.label}
                        className="w-3.5 h-3.5 rounded-full object-cover"
                      />
                    )}
                    {t.label}
                    <button
                      type="button"
                      onClick={() =>
                        setTerms((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="hover:text-error"
                    >
                      <LuX className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => saveMutation.mutate()}
            disabled={saveMutation.isPending}
            className="btn btn-brand-primary w-full"
          >
            {saveMutation.isPending ? (
              <span className="loading loading-spinner" />
            ) : editingId ? (
              "Update Attribute"
            ) : (
              "Create Attribute"
            )}
          </button>
        </div>
      </div>

      {/* Right: Attributes List */}
      <div className="lg:col-span-7 card bg-base-100 border border-base-300">
        <div className="card-body p-5 space-y-4">
          <h2 className="font-bold text-base flex items-center gap-2">
            <LuTag className="w-4 h-4 text-brand-primary" /> Global Attributes
          </h2>

          {isLoading ? (
            <div className="py-10 text-center text-sm opacity-60">
              Loading attributes...
            </div>
          ) : attributes.length === 0 ? (
            <div className="py-10 text-center text-sm opacity-60">
              No global attributes yet. Create one like &quot;Size&quot; or
              &quot;Frame Color&quot; to reuse across products.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table table-sm">
                <thead className="bg-base-200">
                  <tr>
                    <th>Name</th>
                    <th>Type</th>
                    <th>Terms</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {attributes.map((attr) => (
                    <tr key={attr._id}>
                      <td>
                        <div className="font-semibold">{attr.name}</div>
                        <div className="text-[11px] opacity-60">
                          {attr.slug}
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-xs badge-outline capitalize">
                          {attr.type}
                        </span>
                      </td>
                      <td>
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {attr.terms.map((t, idx) => (
                            <span
                              key={t._id || idx}
                              className="badge badge-xs badge-ghost gap-1 py-2"
                            >
                              {attr.type === "color" && t.colorHex && (
                                <span
                                  className="w-2.5 h-2.5 rounded-full border border-base-content/20"
                                  style={{ backgroundColor: t.colorHex }}
                                />
                              )}
                              {attr.type === "image" && t.imageUrl && (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                  src={t.imageUrl}
                                  alt={t.label}
                                  className="w-3 h-3 rounded-full object-cover"
                                />
                              )}
                              {t.label}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="text-right">
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => startEditing(attr)}
                            className="btn btn-sm btn-soft btn-info btn-square"
                            title="Edit"
                          >
                            <LuPencil />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteMutation.mutate(attr._id)}
                            className="btn btn-sm btn-square btn-soft btn-error"
                            title="Delete"
                          >
                            <LuTrash2 />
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
      </div>
    </div>
  );
};

export default AttributesManager;

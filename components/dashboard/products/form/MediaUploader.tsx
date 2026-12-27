"use client";

import { useRef, useState } from "react";
import {
  LuArrowLeft,
  LuArrowRight,
  LuImagePlus,
  LuStar,
  LuTrash2,
  LuUpload,
  LuVideo,
} from "react-icons/lu";
import { toast } from "sonner";
import {
  deleteCloudinaryImage,
  uploadImageToCloudinary,
} from "@/api/products";

export interface ProductImageItem {
  url: string;
  publicId?: string;
  alt?: string;
  isPrimary?: boolean;
  order?: number;
}

interface MediaUploaderProps {
  images: ProductImageItem[];
  onChange: (images: ProductImageItem[]) => void;
  videoUrl: string;
  onVideoUrlChange: (url: string) => void;
  error?: string;
  videoError?: string;
}

interface UploadingItem {
  id: string;
  name: string;
  progress: number;
}

const MediaUploader = ({
  images,
  onChange,
  videoUrl,
  onVideoUrlChange,
  error,
  videoError,
}: MediaUploaderProps) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [uploadingFiles, setUploadingFiles] = useState<UploadingItem[]>([]);
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
  const [compressWebP, setCompressWebP] = useState(true);

  const normalizeOrder = (list: ProductImageItem[]): ProductImageItem[] => {
    const hasPrimary = list.some((img) => img.isPrimary);
    return list.map((img, idx) => ({
      ...img,
      order: idx,
      isPrimary: hasPrimary ? img.isPrimary : idx === 0,
    }));
  };

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const validFiles = Array.from(fileList).filter((file) => {
      if (!file.type.startsWith("image/")) {
        toast.error(`${file.name} is not an image file`);
        return false;
      }
      if (file.size > 15 * 1024 * 1024) {
        toast.error(`${file.name} exceeds 15MB limit`);
        return false;
      }
      return true;
    });

    if (validFiles.length === 0) return;

    const newlyUploaded: ProductImageItem[] = [];

    for (const file of validFiles) {
      const uploadId = `${file.name}-${Date.now()}-${Math.random()}`;
      setUploadingFiles((prev) => [
        ...prev,
        { id: uploadId, name: file.name, progress: 0 },
      ]);

      try {
        const result = await uploadImageToCloudinary(file, {
          folder: "framic/products",
          compress: compressWebP,
          onProgress: (pct) => {
            setUploadingFiles((prev) =>
              prev.map((item) =>
                item.id === uploadId ? { ...item, progress: pct } : item,
              ),
            );
          },
        });

        newlyUploaded.push({
          url: result.url,
          publicId: result.publicId,
          alt: file.name.replace(/\.[^.]+$/, ""),
          isPrimary: images.length === 0 && newlyUploaded.length === 0,
          order: images.length + newlyUploaded.length,
        });
      } catch (err: any) {
        toast.error(
          err?.response?.data?.message || `Failed to upload ${file.name}`,
        );
      } finally {
        setUploadingFiles((prev) => prev.filter((item) => item.id !== uploadId));
      }
    }

    if (newlyUploaded.length > 0) {
      onChange(normalizeOrder([...images, ...newlyUploaded]));
      toast.success(
        `${newlyUploaded.length} image${newlyUploaded.length > 1 ? "s" : ""} uploaded`,
      );
    }
  };

  const handleSetPrimary = (index: number) => {
    const updated = images.map((img, idx) => ({
      ...img,
      isPrimary: idx === index,
    }));
    onChange(updated);
  };

  const handleAltChange = (index: number, alt: string) => {
    const updated = images.map((img, idx) =>
      idx === index ? { ...img, alt } : img,
    );
    onChange(updated);
  };

  const handleMove = (fromIdx: number, toIdx: number) => {
    if (toIdx < 0 || toIdx >= images.length) return;
    const copy = [...images];
    const [moved] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, moved);
    onChange(normalizeOrder(copy));
  };

  const handleRemove = async (index: number) => {
    const target = images[index];
    const remaining = images.filter((_, idx) => idx !== index);
    onChange(normalizeOrder(remaining));

    if (target?.publicId) {
      try {
        await deleteCloudinaryImage(target.publicId);
      } catch {
        // Non-blocking cleanup
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs opacity-70">
          Upload high-res product photos. Drag cards to reorder or set a primary
          thumbnail.
        </p>
        <label className="label cursor-pointer gap-2 py-0">
          <input
            type="checkbox"
            className="checkbox checkbox-xs"
            checked={compressWebP}
            onChange={(e) => setCompressWebP(e.target.checked)}
          />
          <span className="label-text text-xs">Auto WebP compression</span>
        </label>
      </div>

      {/* Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDraggingOver(true);
        }}
        onDragLeave={() => setIsDraggingOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDraggingOver(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-box p-6 text-center cursor-pointer transition-colors ${
          isDraggingOver
            ? "border-brand-primary bg-brand-primary/5"
            : "border-base-300 hover:border-brand-secondary bg-base-200/30"
        }`}
      >
        <LuUpload className="w-8 h-8 mx-auto mb-2 opacity-60" />
        <p className="text-sm font-medium">
          Drag & drop images here, or{" "}
          <span className="text-brand-primary underline">browse files</span>
        </p>
        <p className="text-xs opacity-60 mt-1">
          PNG, JPG, WebP up to 15MB each (auto-optimized to WebP)
        </p>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {error && <p className="text-error text-xs">{error}</p>}

      {/* Active Upload Progress */}
      {uploadingFiles.length > 0 && (
        <div className="space-y-2">
          {uploadingFiles.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-3 p-2 rounded-box bg-base-200 text-xs"
            >
              <span className="truncate flex-1">{item.name}</span>
              <progress
                className="progress progress-primary w-28"
                value={item.progress}
                max={100}
              />
              <span className="w-9 text-right">{item.progress}%</span>
            </div>
          ))}
        </div>
      )}

      {/* Gallery Grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {images.map((img, idx) => (
            <div
              key={`${img.url}-${idx}`}
              draggable
              onDragStart={() => setDraggedIdx(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (draggedIdx !== null && draggedIdx !== idx) {
                  handleMove(draggedIdx, idx);
                }
                setDraggedIdx(null);
              }}
              className={`group relative border rounded-box overflow-hidden bg-base-100 ${
                img.isPrimary
                  ? "border-brand-primary ring-1 ring-brand-primary"
                  : "border-base-300"
              }`}
            >
              <div className="relative aspect-square bg-base-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.url}
                  alt={img.alt || `Product image ${idx + 1}`}
                  className="w-full h-full object-cover"
                />

                {img.isPrimary && (
                  <span className="badge badge-xs badge-primary absolute top-2 left-2 gap-1">
                    <LuStar className="w-2.5 h-2.5" /> Primary
                  </span>
                )}

                <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {!img.isPrimary && (
                    <button
                      type="button"
                      onClick={() => handleSetPrimary(idx)}
                      className="btn btn-xs btn-square bg-base-100/90 border-base-300"
                      title="Set as Primary"
                    >
                      <LuStar className="w-3 h-3" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemove(idx)}
                    className="btn btn-xs btn-square btn-error text-white"
                    title="Remove Image"
                  >
                    <LuTrash2 className="w-3 h-3" />
                  </button>
                </div>

                {/* Reorder buttons */}
                <div className="absolute bottom-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMove(idx, idx - 1)}
                    className="btn btn-xs btn-square bg-base-100/90 border-base-300"
                    title="Move Left"
                  >
                    <LuArrowLeft className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === images.length - 1}
                    onClick={() => handleMove(idx, idx + 1)}
                    className="btn btn-xs btn-square bg-base-100/90 border-base-300"
                    title="Move Right"
                  >
                    <LuArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>

              <div className="p-2">
                <input
                  type="text"
                  value={img.alt ?? ""}
                  onChange={(e) => handleAltChange(idx, e.target.value)}
                  placeholder="Alt text (SEO)"
                  className="input input-xs input-bordered w-full"
                />
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="aspect-square border border-dashed border-base-300 rounded-box flex flex-col items-center justify-center gap-1 text-xs opacity-70 hover:opacity-100 hover:border-brand-primary transition-colors"
          >
            <LuImagePlus className="w-5 h-5" />
            <span>Add More</span>
          </button>
        </div>
      )}

      {/* Optional Video URL */}
      <div className="pt-2">
        <label className="label py-1">
          <span className="label-text text-xs font-medium flex items-center gap-1.5">
            <LuVideo className="w-3.5 h-3.5" /> Product Video / 360° Preview URL
            (Optional)
          </span>
        </label>
        <input
          type="url"
          value={videoUrl}
          onChange={(e) => onVideoUrlChange(e.target.value)}
          placeholder="https://youtube.com/watch?v=... or direct MP4 URL"
          className="input input-sm input-bordered w-full"
        />
        {videoError && <p className="text-error text-xs mt-1">{videoError}</p>}
      </div>
    </div>
  );
};

export default MediaUploader;

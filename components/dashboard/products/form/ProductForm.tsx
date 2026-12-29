"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  LuCheck,
  LuFileText,
  LuImage,
  LuLoader,
  LuRocket,
  LuRotateCcw,
  LuSave,
  LuX,
} from "react-icons/lu";
import { toast } from "sonner";
import {
  checkSlugAvailability,
  createProduct,
  updateProduct,
} from "@/api/products";
import {
  productFormSchema,
  type ProductFormOutput,
  type ProductFormValues,
} from "@/schema/productSchema";
import RichTextEditor from "./RichTextEditor";
import MediaUploader from "./MediaUploader";
import PricingSection from "./PricingSection";
import VariantMatrixSection from "./VariantMatrixSection";
import InventoryShippingSection from "./InventoryShippingSection";
import SeoSection from "./SeoSection";
import SidebarPanel from "./SidebarPanel";

const DRAFT_STORAGE_KEY = "framic_add_product_draft_v1";

const toSlug = (text: string) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

interface ProductFormProps {
  mode?: "create" | "edit";
  productId?: string;
  initialValues?: Partial<ProductFormValues>;
}

const DEFAULT_VALUES: ProductFormValues = {
  title: "",
  slug: "",
  subtitle: "",
  description: "",
  productType: "Framed Poster",
  brand: "Framic",
  status: "draft",
  visibility: "public",
  isFeatured: false,
  publishedAt: "",
  images: [],
  videoUrl: "",
  regularPrice: 0,
  salePrice: undefined,
  costPrice: undefined,
  saleStartDate: "",
  saleEndDate: "",
  hasVariants: false,
  variantOptions: [],
  variants: [],
  specifications: [],
  sku: "",
  barcode: "",
  trackQuantity: true,
  stock: 10,
  lowStockThreshold: 5,
  allowBackorder: false,
  weightGrams: undefined,
  dimensions: {},
  freeShipping: false,
  isFragile: true,
  category: "",
  categoryId: "",
  subcategory: "",
  subcategoryId: "",
  collections: [],
  tags: [],
  seo: {
    metaTitle: "",
    metaDescription: "",
    ogImage: "",
  },
};

const ProductForm = ({
  mode = "create",
  productId,
  initialValues,
}: ProductFormProps) => {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [slugManuallyEdited, setSlugManuallyEdited] = useState(mode === "edit");
  const [slugStatus, setSlugStatus] = useState<
    "idle" | "checking" | "available" | "taken"
  >("idle");
  const [draftRestored, setDraftRestored] = useState(false);
  const skipDraftSaveRef = useRef(false);

  const methods = useForm<ProductFormValues, unknown, ProductFormOutput>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      ...DEFAULT_VALUES,
      ...initialValues,
    },
  });

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isDirty },
  } = methods;

  const title = watch("title");
  const slug = watch("slug");
  const description = watch("description") || "";
  const images = watch("images") ?? [];
  const videoUrl = watch("videoUrl") || "";
  const currentStatus = watch("status");

  // Restore local draft on mount in create mode
  useEffect(() => {
    if (mode !== "create") return;
    try {
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<ProductFormValues>;
        if (parsed && (parsed.title || parsed.images?.length)) {
          reset({ ...DEFAULT_VALUES, ...parsed });
          setDraftRestored(true);
        }
      }
    } catch {
      // Ignore invalid JSON
    }
  }, [mode, reset]);

  // Auto-save draft in create mode
  useEffect(() => {
    if (mode !== "create") return;
    const subscription = watch((values) => {
      if (skipDraftSaveRef.current) return;
      try {
        localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(values));
      } catch {
        // Ignore quota errors
      }
    });
    return () => subscription.unsubscribe();
  }, [mode, watch]);

  // Warn before leaving with unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  // Auto-generate slug from title unless manually edited
  useEffect(() => {
    if (!slugManuallyEdited && title) {
      setValue("slug", toSlug(title), { shouldValidate: false });
    }
  }, [title, slugManuallyEdited, setValue]);

  // Debounced slug availability check
  useEffect(() => {
    if (!slug || slug.length < 2) {
      setSlugStatus("idle");
      return;
    }

    setSlugStatus("checking");
    const timer = setTimeout(async () => {
      try {
        const res = await checkSlugAvailability(slug, productId);
        setSlugStatus(res.available ? "available" : "taken");
      } catch {
        setSlugStatus("idle");
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [slug, productId]);

  const mutation = useMutation({
    mutationFn: (payload: ProductFormOutput) =>
      mode === "edit" && productId
        ? updateProduct(productId, payload)
        : createProduct(payload),
    onSuccess: (res) => {
      toast.success(res.message || "Product saved successfully");
      if (mode === "create") {
        skipDraftSaveRef.current = true;
        localStorage.removeItem(DRAFT_STORAGE_KEY);
        reset(DEFAULT_VALUES);
        setSlugManuallyEdited(false);
        setDraftRestored(false);
      }
      queryClient.invalidateQueries({ queryKey: ["products"] });
      if (mode === "edit" && productId) {
        queryClient.invalidateQueries({ queryKey: ["product", productId] });
      }
      router.push("/dashboard/products");
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message ||
          "Failed to save product. Please check your inputs.",
      );
    },
  });

  const submitWithStatus = (targetStatus?: ProductFormValues["status"]) => {
    if (targetStatus) {
      setValue("status", targetStatus);
    }
    handleSubmit(
      (data) => {
        mutation.mutate(data);
      },
      (formErrors) => {
        const firstError = Object.values(formErrors)[0];
        const msg =
          (firstError as any)?.message ||
          "Please fix the highlighted validation errors";
        toast.error(msg);
      },
    )();
  };

  const clearDraft = () => {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
    reset(DEFAULT_VALUES);
    setSlugManuallyEdited(false);
    setDraftRestored(false);
    toast.info("Draft cleared");
  };

  return (
    <FormProvider {...methods}>
      <form onSubmit={(e) => e.preventDefault()} className="space-y-6 pb-24">
        {draftRestored && (
          <div className="alert alert-info py-2.5 text-xs flex items-center justify-between">
            <span>Unsaved draft restored from your previous session.</span>
            <button
              type="button"
              onClick={clearDraft}
              className="btn btn-xs btn-ghost gap-1"
            >
              <LuRotateCcw className="w-3.5 h-3.5" /> Reset Form
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Main Left Column */}
          <div className="lg:col-span-8 space-y-6">
            {/* Basic Info Card */}
            <div className="card bg-base-100 border border-base-300">
              <div className="card-body p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <LuFileText className="w-5 h-5 text-brand-primary" />
                  <div>
                    <h2 className="font-bold text-base">Basic Information</h2>
                    <p className="text-xs opacity-70">
                      Product title, URL slug, and rich description
                    </p>
                  </div>
                </div>

                <div>
                  <label className="label py-1">
                    <span className="label-text text-xs font-medium">
                      Product Title *
                    </span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Cyberpunk Neon Samurai Framed Poster"
                    className="input input-bordered w-full"
                    {...register("title")}
                  />
                  {errors.title && (
                    <p className="text-error text-xs mt-1">
                      {errors.title.message}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center justify-between">
                      <label className="label py-1">
                        <span className="label-text text-xs font-medium">
                          URL Slug *
                        </span>
                      </label>
                      {slugStatus === "checking" && (
                        <span className="text-[11px] opacity-60 flex items-center gap-1">
                          <LuLoader className="w-3 h-3 animate-spin" /> Checking
                        </span>
                      )}
                      {slugStatus === "available" && (
                        <span className="text-[11px] text-success flex items-center gap-1">
                          <LuCheck className="w-3 h-3" /> Available
                        </span>
                      )}
                      {slugStatus === "taken" && (
                        <span className="text-[11px] text-error flex items-center gap-1">
                          <LuX className="w-3 h-3" /> Already taken
                        </span>
                      )}
                    </div>
                    <input
                      type="text"
                      placeholder="cyberpunk-neon-samurai-poster"
                      className="input input-sm input-bordered w-full"
                      {...register("slug", {
                        onChange: () => setSlugManuallyEdited(true),
                      })}
                    />
                    {errors.slug && (
                      <p className="text-error text-xs mt-1">
                        {errors.slug.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="label py-1">
                      <span className="label-text text-xs font-medium">
                        Product Type
                      </span>
                    </label>
                    <select
                      className="select select-sm select-bordered w-full"
                      {...register("productType")}
                    >
                      <option value="Framed Poster">Framed Poster</option>
                      <option value="Poster Print">Poster Print</option>
                      <option value="Canvas Art">Canvas Art</option>
                      <option value="Frame Only">Frame Only</option>
                      <option value="Digital Art">Digital Art</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label py-1">
                      <span className="label-text text-xs font-medium">
                        Short Subtitle / Tagline (Optional)
                      </span>
                    </label>
                    <input
                      type="text"
                      placeholder="Museum-grade 300gsm matte print with shatterproof glass"
                      className="input input-sm input-bordered w-full"
                      {...register("subtitle")}
                    />
                  </div>

                  <div>
                    <label className="label py-1">
                      <span className="label-text text-xs font-medium">
                        Brand / Studio
                      </span>
                    </label>
                    <input
                      type="text"
                      placeholder="Framic"
                      className="input input-sm input-bordered w-full"
                      {...register("brand")}
                    />
                  </div>
                </div>

                <div>
                  <label className="label py-1">
                    <span className="label-text text-xs font-medium">
                      Rich Description (Supports Headings, Lists, Links &
                      Images)
                    </span>
                  </label>
                  <RichTextEditor
                    value={description}
                    onChange={(html) =>
                      setValue("description", html, { shouldDirty: true })
                    }
                  />
                </div>
              </div>
            </div>

            {/* Media Card */}
            <div className="card bg-base-100 border border-base-300">
              <div className="card-body p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <LuImage className="w-5 h-5 text-brand-primary" />
                  <h2 className="font-bold text-base">
                    Media & Product Gallery
                  </h2>
                </div>

                <MediaUploader
                  images={images}
                  onChange={(nextImages) =>
                    setValue("images", nextImages, {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }
                  videoUrl={videoUrl}
                  onVideoUrlChange={(url) =>
                    setValue("videoUrl", url, { shouldDirty: true })
                  }
                  error={errors.images?.message}
                  videoError={errors.videoUrl?.message}
                />
              </div>
            </div>

            <PricingSection />
            <VariantMatrixSection />
            <InventoryShippingSection />
            <SeoSection />
          </div>

          {/* Sticky Right Sidebar */}
          <div className="lg:col-span-4">
            <SidebarPanel />
          </div>
        </div>

        {/* Sticky Bottom Action Bar */}
        <div className="sticky bottom-0 left-0 right-0 z-30 bg-base-100/95 backdrop-blur border-t border-base-300 px-6 py-3 rounded-box">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs opacity-70 hidden sm:block">
              {isDirty ? (
                <span className="text-warning font-medium">
                  ● Unsaved changes
                </span>
              ) : (
                <span>All changes up to date</span>
              )}
            </div>

            <div className="flex items-center gap-2 ml-auto flex-wrap">
              <button
                type="button"
                onClick={() => router.push("/dashboard/products")}
                className="btn max-xs:btn-xs btn-error btn-ghost"
                disabled={mutation.isPending}
              >
                Discard
              </button>

              {mode === "edit" ? (
                <button
                  type="button"
                  onClick={() => submitWithStatus()}
                  className="btn max-xs:btn-xs btn-brand-primary"
                  disabled={mutation.isPending || slugStatus === "taken"}
                >
                  {mutation.isPending ? (
                    <span className="loading loading-spinner" />
                  ) : (
                    <LuSave />
                  )}
                  Update Product
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => submitWithStatus("draft")}
                    className="btn max-xs:btn-xs btn-outline"
                    disabled={mutation.isPending}
                  >
                    {mutation.isPending && currentStatus === "draft" ? (
                      <span className="loading loading-spinner" />
                    ) : (
                      <LuSave />
                    )}
                    Save as Draft
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      submitWithStatus(
                        currentStatus === "scheduled"
                          ? "scheduled"
                          : "published",
                      )
                    }
                    className="btn max-xs:btn-xs btn-brand-primary"
                    disabled={mutation.isPending || slugStatus === "taken"}
                  >
                    {mutation.isPending && currentStatus !== "draft" ? (
                      <span className="loading loading-spinner" />
                    ) : (
                      <LuRocket />
                    )}
                    {currentStatus === "scheduled"
                      ? "Schedule Product"
                      : "Publish Product"}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </form>
    </FormProvider>
  );
};

export default ProductForm;

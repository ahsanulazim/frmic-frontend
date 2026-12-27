"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  LuEye,
  LuImagePlus,
  LuSave,
  LuSend,
  LuSparkles,
  LuTrash2,
  LuWandSparkles,
} from "react-icons/lu";
import { toast } from "sonner";
import {
  createBlog,
  updateBlog,
  type BlogCoverImage,
  type DashboardBlog,
  type UpsertBlogPayload,
} from "@/api/blogs";
import { getAllBlogCategories } from "@/api/blogCategories";
import {
  generateAiBlogSeo,
  improveAiBlogContent,
  type AiGeneratedBlogDraft,
} from "@/api/ai";
import { uploadImageToCloudinary } from "@/api/products";
import { blogFormSchema, type BlogFormValues } from "@/schema/blog.schema";
import { useUser } from "@/context/UserProvider";
import RichTextEditor from "@/components/dashboard/products/form/RichTextEditor";
import BlogAiAssistantModal from "./BlogAiAssistantModal";
import BlogPreviewModal from "./BlogPreviewModal";

interface BlogFormProps {
  initialBlog?: DashboardBlog;
}

const toSlug = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

const BlogForm = ({ initialBlog }: BlogFormProps) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useUser();
  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const aiModalRef = useRef<HTMLDialogElement>(null);
  const previewModalRef = useRef<HTMLDialogElement>(null);

  const [coverImage, setCoverImage] = useState<BlogCoverImage>(
    initialBlog?.coverImage ?? { url: "", publicId: "" },
  );
  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const [isImproving, setIsImproving] = useState(false);
  const [isGeneratingSeo, setIsGeneratingSeo] = useState(false);
  const [slugTouched, setSlugTouched] = useState(Boolean(initialBlog?.slug));

  const { data: categories = [] } = useQuery({
    queryKey: ["blog-categories"],
    queryFn: () => getAllBlogCategories({ activeOnly: true }),
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<BlogFormValues>({
    resolver: zodResolver(blogFormSchema) as never,
    defaultValues: {
      title: initialBlog?.title ?? "",
      slug: initialBlog?.slug ?? "",
      excerpt: initialBlog?.excerpt ?? "",
      content: initialBlog?.content ?? "",
      category: initialBlog?.category?._id ?? "",
      tagsText: initialBlog?.tags?.join(", ") ?? "",
      status: initialBlog?.status ?? "draft",
      isFeatured: initialBlog?.isFeatured ?? false,
      authorName: initialBlog?.author?.name || user.name || "Framic Team",
      metaTitle: initialBlog?.seo?.metaTitle ?? "",
      metaDescription: initialBlog?.seo?.metaDescription ?? "",
    },
  });

  const watchedTitle = watch("title");
  const watchedContent = watch("content");
  const watchedExcerpt = watch("excerpt");
  const watchedTagsText = watch("tagsText");

  useEffect(() => {
    if (!slugTouched && watchedTitle) {
      setValue("slug", toSlug(watchedTitle));
    }
  }, [watchedTitle, slugTouched, setValue]);

  const saveMutation = useMutation({
    mutationFn: async ({
      values,
      overrideStatus,
    }: {
      values: BlogFormValues;
      overrideStatus?: "draft" | "published";
    }) => {
      const tags = (values.tagsText || "")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const payload: UpsertBlogPayload = {
        title: values.title,
        slug: values.slug || undefined,
        excerpt: values.excerpt || "",
        content: values.content,
        coverImage,
        category: values.category || null,
        tags,
        status: overrideStatus ?? values.status,
        isFeatured: values.isFeatured,
        authorName: values.authorName || user.name,
        seo: {
          metaTitle: values.metaTitle || "",
          metaDescription: values.metaDescription || "",
        },
      };

      if (initialBlog) {
        return updateBlog(initialBlog._id, payload);
      }
      return createBlog(payload);
    },
    onSuccess: (saved) => {
      toast.success(
        saved.status === "published"
          ? "Blog published successfully"
          : "Blog saved as draft",
      );
      queryClient.invalidateQueries({ queryKey: ["admin-blogs"] });
      router.push("/dashboard/blogs");
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Failed to save blog");
    },
  });

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file");
      return;
    }

    setIsUploadingCover(true);
    try {
      const uploaded = await uploadImageToCloudinary(file, {
        folder: "framic/blogs/covers",
      });
      setCoverImage({ url: uploaded.url, publicId: uploaded.publicId });
      toast.success("Cover image uploaded");
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message || "Failed to upload cover image",
      );
    } finally {
      setIsUploadingCover(false);
    }
  };

  const handleApplyAiDraft = (draft: AiGeneratedBlogDraft) => {
    setValue("title", draft.title, { shouldValidate: true });
    setValue("slug", toSlug(draft.slugSuggestion || draft.title));
    setSlugTouched(true);
    setValue("excerpt", draft.excerpt);
    setValue("content", draft.content, { shouldValidate: true });
    setValue("tagsText", draft.tags.join(", "));
    setValue("metaTitle", draft.seo.metaTitle);
    setValue("metaDescription", draft.seo.metaDescription);

    if (draft.suggestedCategoryName && categories.length > 0) {
      const match = categories.find(
        (c) =>
          c.name.toLowerCase() === draft.suggestedCategoryName.toLowerCase(),
      );
      if (match) {
        setValue("category", match._id);
      }
    }
  };

  const handleImproveContent = async (
    action: "rewrite" | "expand" | "shorten" | "fix_grammar",
  ) => {
    if (!watchedContent || watchedContent.trim() === "<p></p>") {
      toast.error("Write some content first before using AI polish");
      return;
    }
    setIsImproving(true);
    try {
      const improved = await improveAiBlogContent({
        content: watchedContent,
        action,
      });
      setValue("content", improved, { shouldValidate: true });
      toast.success("Content updated with AI");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "AI improvement failed");
    } finally {
      setIsImproving(false);
    }
  };

  const handleGenerateSeo = async () => {
    if (!watchedTitle && !watchedContent) {
      toast.error("Add a title or content first");
      return;
    }
    setIsGeneratingSeo(true);
    try {
      const seo = await generateAiBlogSeo({
        title: watchedTitle,
        content: watchedContent,
      });
      setValue("excerpt", seo.excerpt);
      setValue("tagsText", seo.tags.join(", "));
      setValue("metaTitle", seo.metaTitle);
      setValue("metaDescription", seo.metaDescription);
      toast.success("Excerpt, tags & SEO generated");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to generate SEO");
    } finally {
      setIsGeneratingSeo(false);
    }
  };

  const parsedTags = (watchedTagsText || "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  return (
    <form
      onSubmit={handleSubmit((values) => saveMutation.mutate({ values }))}
      className="fieldset"
    >
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-base-100 border border-base-300 rounded-box p-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => aiModalRef.current?.showModal()}
            className="btn bg-linear-to-r from-brand-primary to-amber-600 text-white border-0"
          >
            <LuSparkles />
            Write with AI
          </button>
          <button
            type="button"
            onClick={() => previewModalRef.current?.showModal()}
            className="btn"
          >
            <LuEye />
            Preview
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={saveMutation.isPending}
            onClick={handleSubmit((values) =>
              saveMutation.mutate({ values, overrideStatus: "draft" }),
            )}
            className="btn"
          >
            <LuSave />
            Save Draft
          </button>
          <button
            type="button"
            disabled={saveMutation.isPending}
            onClick={handleSubmit((values) =>
              saveMutation.mutate({ values, overrideStatus: "published" }),
            )}
            className="btn bg-brand-primary text-white hover:bg-brand-primary/90 border-0"
          >
            <LuSend />
            {initialBlog?.status === "published"
              ? "Update Published"
              : "Publish"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content Column */}
        <div className="lg:col-span-2 space-y-5">
          <div className="card bg-base-100 border border-base-300 p-5 space-y-4">
            <div className="form-control">
              <label className="label">
                Title <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                {...register("title")}
                placeholder="Enter a compelling blog title..."
                className="input input-bordered w-full font-semibold"
              />
              {errors.title && (
                <p className="text-error text-xs mt-1">
                  {errors.title.message}
                </p>
              )}
            </div>

            <div className="form-control">
              <label className="label">
                Slug <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                {...register("slug", {
                  onChange: () => setSlugTouched(true),
                })}
                placeholder="auto-generated-from-title"
                className="input input-bordered input-sm w-full font-mono text-xs"
              />
            </div>

            <div className="form-control">
              <label className="label">
                Excerpt <span className="text-red-600">*</span>
              </label>
              <textarea
                rows={2}
                {...register("excerpt")}
                placeholder="Short summary shown on blog cards..."
                className="textarea textarea-bordered w-full text-sm"
              />
            </div>

            {/* Rich Text Editor + AI Polish Toolbar */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="label">
                  Content<span className="text-red-600">*</span>
                </label>
                <div className="flex flex-wrap items-center gap-1">
                  <span className="text-[11px] opacity-60 mr-1 inline-flex items-center gap-1">
                    <LuWandSparkles /> AI Polish:
                  </span>
                  {(
                    [
                      { key: "rewrite", label: "Rewrite" },
                      { key: "expand", label: "Expand" },
                      { key: "shorten", label: "Shorten" },
                      { key: "fix_grammar", label: "Fix Grammar" },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      disabled={isImproving}
                      onClick={() => handleImproveContent(item.key)}
                      className="btn btn-xs btn-ghost border border-base-300"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <RichTextEditor
                value={watchedContent}
                onChange={(html) =>
                  setValue("content", html, { shouldValidate: true })
                }
                placeholder="Write your blog article here, or click 'Write with AI' above..."
                uploadFolder="framic/blogs/content"
              />
              {errors.content && (
                <p className="text-error text-xs">{errors.content.message}</p>
              )}
            </div>
          </div>
        </div>

        {/* Right Sidebar Column */}
        <div className="space-y-5">
          {/* Publishing Settings */}
          <div className="card bg-base-100 border border-base-300 p-5 space-y-4">
            <h2 className="font-semibold text-sm uppercase tracking-wider opacity-70">
              Publishing
            </h2>

            <div className="form-control">
              <label className="label py-1">
                <span className="label-text text-xs font-medium">Status</span>
              </label>
              <select
                {...register("status")}
                className="select select-bordered select-sm w-full"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>

            <div className="form-control">
              <label className="label py-1">
                <span className="label-text text-xs font-medium">
                  Author Name
                </span>
              </label>
              <input
                type="text"
                {...register("authorName")}
                className="input input-bordered input-sm w-full"
              />
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                {...register("isFeatured")}
                className="checkbox checkbox-sm"
              />
              <span className="text-sm">Feature this post</span>
            </label>
          </div>

          {/* Category & Tags */}
          <div className="card bg-base-100 border border-base-300 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-sm uppercase tracking-wider opacity-70">
                Organization
              </h2>
              <Link
                href="/dashboard/blogs/categories"
                className="link link-primary text-xs"
              >
                Manage
              </Link>
            </div>

            <div className="form-control">
              <label className="label py-1">
                <span className="label-text text-xs font-medium">Category</span>
              </label>
              <select
                {...register("category")}
                className="select select-bordered select-sm w-full"
              >
                <option value="">Uncategorized</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-control">
              <label className="label py-1">
                <span className="label-text text-xs font-medium">
                  Tags (comma separated)
                </span>
              </label>
              <input
                type="text"
                {...register("tagsText")}
                placeholder="wall art, framing tips, home decor"
                className="input input-bordered input-sm w-full"
              />
              {parsedTags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {parsedTags.map((tag) => (
                    <span key={tag} className="badge badge-ghost badge-xs">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Cover Image */}
          <div className="card bg-base-100 border border-base-300 p-5 space-y-3">
            <h2 className="font-semibold text-sm uppercase tracking-wider opacity-70">
              Cover Image
            </h2>

            <input
              ref={coverInputRef}
              type="file"
              accept="image/*"
              onChange={handleCoverUpload}
              className="hidden"
            />

            {coverImage.url ? (
              <div className="relative group rounded-box overflow-hidden border border-base-300">
                <img
                  src={coverImage.url}
                  alt="Cover"
                  className="w-full h-44 object-cover"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => coverInputRef.current?.click()}
                    className="btn btn-xs btn-neutral"
                  >
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={() => setCoverImage({ url: "", publicId: "" })}
                    className="btn btn-xs btn-error text-white"
                  >
                    <LuTrash2 className="size-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                disabled={isUploadingCover}
                onClick={() => coverInputRef.current?.click()}
                className="border-2 border-dashed border-base-300 rounded-box p-6 w-full flex flex-col items-center justify-center gap-2 hover:border-brand-primary transition-colors cursor-pointer"
              >
                {isUploadingCover ? (
                  <span className="loading loading-spinner loading-sm" />
                ) : (
                  <LuImagePlus className="size-6 opacity-50" />
                )}
                <span className="text-xs opacity-70">
                  {isUploadingCover ? "Uploading..." : "Click to upload cover"}
                </span>
              </button>
            )}
          </div>

          {/* SEO */}
          <div className="card bg-base-100 border border-base-300 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-semibold text-sm uppercase tracking-wider opacity-70">
                SEO
              </h2>
              <button
                type="button"
                disabled={isGeneratingSeo}
                onClick={handleGenerateSeo}
                className="btn btn-xs btn-ghost text-brand-primary"
              >
                <LuSparkles className="size-3.5" />
                {isGeneratingSeo ? "Generating..." : "Auto-Generate"}
              </button>
            </div>

            <div className="form-control">
              <label className="label py-1">
                <span className="label-text text-xs font-medium">
                  Meta Title
                </span>
              </label>
              <input
                type="text"
                {...register("metaTitle")}
                placeholder="SEO title (max 60 chars)"
                className="input input-bordered input-sm w-full"
              />
            </div>

            <div className="form-control">
              <label className="label py-1">
                <span className="label-text text-xs font-medium">
                  Meta Description
                </span>
              </label>
              <textarea
                rows={3}
                {...register("metaDescription")}
                placeholder="SEO description (max 155 chars)"
                className="textarea textarea-bordered textarea-sm w-full"
              />
            </div>
          </div>
        </div>
      </div>

      {/* AI Assistant Modal */}
      <BlogAiAssistantModal
        ref={aiModalRef}
        onApplyDraft={handleApplyAiDraft}
      />

      {/* Live Preview Modal */}
      <BlogPreviewModal
        ref={previewModalRef}
        blog={{
          title: watchedTitle,
          excerpt: watchedExcerpt,
          content: watchedContent,
          coverImageUrl: coverImage.url,
          tags: parsedTags,
        }}
      />
    </form>
  );
};

export default BlogForm;

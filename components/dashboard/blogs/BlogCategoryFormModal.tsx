"use client";

import { useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  createBlogCategory,
  updateBlogCategory,
  type BlogCategory,
} from "@/api/blogCategories";
import {
  blogCategoryFormSchema,
  type BlogCategoryFormValues,
} from "@/schema/blog.schema";

interface BlogCategoryFormModalProps {
  ref: React.RefObject<HTMLDialogElement | null>;
  category: BlogCategory | null;
  onSaved?: () => void;
  onClose?: () => void;
}

const BlogCategoryFormModal = ({
  ref,
  category,
  onSaved,
  onClose,
}: BlogCategoryFormModalProps) => {
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BlogCategoryFormValues>({
    resolver: zodResolver(blogCategoryFormSchema) as never,
    defaultValues: {
      name: "",
      slug: "",
      description: "",
      isActive: true,
    },
  });

  useEffect(() => {
    if (category) {
      reset({
        name: category.name,
        slug: category.slug,
        description: category.description || "",
        isActive: category.isActive,
      });
    } else {
      reset({ name: "", slug: "", description: "", isActive: true });
    }
  }, [category, reset]);

  const saveMutation = useMutation({
    mutationFn: (values: BlogCategoryFormValues) =>
      category
        ? updateBlogCategory(category._id, values)
        : createBlogCategory(values),
    onSuccess: () => {
      toast.success(
        category ? "Blog category updated" : "Blog category created",
      );
      queryClient.invalidateQueries({ queryKey: ["blog-categories"] });
      ref.current?.close();
      onSaved?.();
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message || "Failed to save blog category",
      );
    },
  });

  const isSaving = saveMutation.isPending;

  const handleClose = () => {
    if (isSaving) return;
    ref.current?.close();
    onClose?.();
  };

  return (
    <dialog
      ref={ref}
      className="modal"
      onCancel={(e) => {
        if (isSaving) e.preventDefault();
        else onClose?.();
      }}
    >
      <div className="modal-box">
        <h3 className="font-bold text-lg mb-4">
          {category ? "Edit Blog Category" : "New Blog Category"}
        </h3>

        <form
          onSubmit={handleSubmit((values) => saveMutation.mutate(values))}
          className="fieldset"
        >
          <div className="form-control">
            <label className="label">
              Name<span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              {...register("name")}
              placeholder="e.g. Frame Guide"
              className="input input-bordered w-full"
            />
            {errors.name && (
              <p className="text-error text-xs mt-1">{errors.name.message}</p>
            )}
          </div>

          <div className="form-control">
            <label className="label">Slug (optional)</label>
            <input
              type="text"
              {...register("slug")}
              placeholder="auto-generated-from-name"
              className="input input-bordered w-full"
            />
          </div>

          <div className="form-control">
            <label className="label">Description</label>
            <textarea
              {...register("description")}
              rows={3}
              placeholder="Short description of this blog category..."
              className="textarea textarea-bordered w-full"
            />
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              {...register("isActive")}
              className="checkbox checkbox-sm"
            />
            <span className="text-sm">Active</span>
          </label>

          <div className="modal-action">
            <button
              type="button"
              onClick={handleClose}
              disabled={isSaving}
              className="btn btn-ghost btn-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="btn btn-sm bg-brand-primary text-white hover:bg-brand-primary/90 border-0"
            >
              {isSaving ? "Saving..." : "Save Category"}
            </button>
          </div>
        </form>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button type="submit" disabled={isSaving} onClick={() => onClose?.()}>
          close
        </button>
      </form>
    </dialog>
  );
};

export default BlogCategoryFormModal;

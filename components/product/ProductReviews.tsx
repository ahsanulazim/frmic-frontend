"use client";

import {
  createProductReview,
  getProductReviews,
  uploadReviewImage,
  type GetProductReviewsResponse,
  type ReviewImage,
  type ReviewSortOption,
} from "@/api/reviews";
import { useAuth } from "@/context/AuthProvider";
import axios from "axios";
import moment from "moment";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { FaRegStar, FaStar } from "react-icons/fa6";
import { LuImagePlus, LuX } from "react-icons/lu";
import { toast } from "sonner";

interface ProductReviewsProps {
  productId: string;
}

const STAR_LEVELS: (5 | 4 | 3 | 2 | 1)[] = [5, 4, 3, 2, 1];
const MAX_IMAGES = 4;

const StarRow = ({
  rating,
  sizeClass = "size-4",
}: {
  rating: number;
  sizeClass?: string;
}) => {
  const rounded = Math.round(rating);
  return (
    <div className="flex items-center gap-0.5 text-amber-400">
      {[1, 2, 3, 4, 5].map((star) =>
        star <= rounded ? (
          <FaStar key={star} className={sizeClass} />
        ) : (
          <FaRegStar key={star} className={`${sizeClass} text-base-300`} />
        ),
      )}
    </div>
  );
};

const ProductReviews = ({ productId }: ProductReviewsProps) => {
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [data, setData] = useState<GetProductReviewsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<ReviewSortOption>("newest");
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);

  // Review form state
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [uploadedImages, setUploadedImages] = useState<ReviewImage[]>([]);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fetchReviews = useCallback(async () => {
    try {
      const res = await getProductReviews(productId, {
        page,
        limit: 4,
        sort,
      });
      setData(res);
    } catch {
      toast.error("Failed to load reviews");
    } finally {
      setLoading(false);
    }
  }, [productId, page, sort]);

  useEffect(() => {
    let cancelled = false;
    getProductReviews(productId, { page, limit: 4, sort })
      .then((res) => {
        if (!cancelled) {
          setData(res);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          toast.error("Failed to load reviews");
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [productId, page, sort]);

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const remainingSlots = MAX_IMAGES - uploadedImages.length;
    if (remainingSlots <= 0) {
      toast.error(`You can upload up to ${MAX_IMAGES} images`);
      return;
    }

    const selected = Array.from(files)
      .filter((file) => file.type.startsWith("image/"))
      .slice(0, remainingSlots);

    if (selected.length === 0) {
      toast.error("Please select valid image files");
      return;
    }

    setUploadingImage(true);
    try {
      const results = await Promise.all(selected.map(uploadReviewImage));
      setUploadedImages((prev) => [...prev, ...results]);
      toast.success("Image uploaded");
    } catch {
      toast.error("Failed to upload image");
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleRemoveImage = (index: number) => {
    setUploadedImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Please add a review title");
      return;
    }
    if (!comment.trim()) {
      toast.error("Please add your detailed review");
      return;
    }

    setSubmitting(true);
    try {
      const res = await createProductReview({
        productId,
        rating,
        title: title.trim(),
        comment: comment.trim(),
        images: uploadedImages,
      });
      toast.success(res.message);
      setTitle("");
      setComment("");
      setRating(5);
      setUploadedImages([]);
      await fetchReviews();
    } catch (err: unknown) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.message
        : undefined;
      toast.error(message || "Failed to submit review");
    } finally {
      setSubmitting(false);
    }
  };

  const summary = data?.summary ?? {
    averageRating: 0,
    totalReviews: 0,
    breakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
  };
  const pagination = data?.pagination;
  const reviews = data?.reviews ?? [];
  const viewer = data?.viewer;

  return (
    <div className="space-y-8">
      {/* Top Rating Summary */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center pb-6 border-b border-base-300">
        <div className="md:col-span-4 flex flex-col items-center justify-center text-center space-y-2">
          <div className="flex items-baseline gap-1.5">
            <span className="text-4xl font-bold text-base-content">
              {summary.averageRating.toFixed(1)}
            </span>
            <span className="text-sm text-base-content/70">out of 5</span>
          </div>
          <StarRow rating={summary.averageRating} sizeClass="size-4" />
          <p className="text-xs text-base-content/70">
            ({summary.totalReviews}{" "}
            {summary.totalReviews === 1 ? "Review" : "Reviews"})
          </p>
        </div>

        <div className="md:col-span-8 md:border-l md:border-base-300 md:pl-8 space-y-2">
          {STAR_LEVELS.map((star) => {
            const count = summary.breakdown[star] ?? 0;
            const percent =
              summary.totalReviews > 0
                ? Math.round((count / summary.totalReviews) * 100)
                : 0;
            return (
              <div key={star} className="flex items-center gap-3 text-xs">
                <span className="w-11 shrink-0 font-medium text-base-content/80">
                  {star} Star
                </span>
                <div className="flex-1 h-2 bg-base-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-400 rounded-full transition-all duration-300"
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <span className="w-7 text-right text-base-content/60">
                  {count}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Review List Header */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold">Review List</h3>
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <p className="text-base-content/70">
            {pagination && pagination.totalReviews > 0
              ? `Showing ${pagination.from}-${pagination.to} of ${pagination.totalReviews} results`
              : "No approved reviews yet"}
          </p>
          <div className="flex items-center gap-2">
            <span className="text-base-content/70">Sort by :</span>
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value as ReviewSortOption);
                setPage(1);
              }}
              className="select select-sm select-bordered rounded-full"
            >
              <option value="newest">Newest</option>
              <option value="highest">Highest Rating</option>
              <option value="lowest">Lowest Rating</option>
            </select>
          </div>
        </div>

        {/* Review Items */}
        {loading ? (
          <div className="py-10 flex justify-center">
            <span className="loading loading-spinner loading-md text-brand-primary" />
          </div>
        ) : reviews.length === 0 ? (
          <div className="py-8 text-center text-sm text-base-content/60 border border-dashed border-base-300 rounded-box">
            No customer reviews yet for this product.
          </div>
        ) : (
          <div className="divide-y divide-base-200">
            {reviews.map((review) => {
              const authorName = review.userId?.name || "Customer";
              const authorInitial = authorName.charAt(0).toUpperCase();
              return (
                <article key={review._id} className="py-5 space-y-2.5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="avatar placeholder">
                        <div className="w-10 h-10 rounded-full bg-base-200 text-base-content font-semibold overflow-hidden flex items-center justify-center">
                          {review.userId?.avatar ? (
                            <Image
                              src={review.userId.avatar}
                              alt={authorName}
                              width={40}
                              height={40}
                              unoptimized
                              className="w-10 h-10 object-cover"
                            />
                          ) : (
                            <span>{authorInitial}</span>
                          )}
                        </div>
                      </div>
                      <div>
                        <p className="font-semibold text-sm leading-tight">
                          {authorName}
                        </p>
                        {review.isVerifiedPurchase && (
                          <p className="text-xs text-base-content/60">
                            (Verified)
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="text-xs text-base-content/60 shrink-0">
                      {moment(review.createdAt).fromNow()}
                    </span>
                  </div>

                  <h4 className="font-bold text-sm sm:text-base">
                    {review.title}
                  </h4>
                  <p className="text-sm text-base-content/80 leading-relaxed whitespace-pre-line">
                    {review.comment}
                  </p>

                  <div className="flex items-center gap-2 pt-0.5">
                    <StarRow rating={review.rating} sizeClass="size-3.5" />
                    <span className="text-xs font-semibold">
                      {review.rating.toFixed(1)}
                    </span>
                  </div>

                  {review.images && review.images.length > 0 && (
                    <div className="flex flex-wrap gap-2.5 pt-2">
                      {review.images.map((img, idx) => (
                        <button
                          key={`${review._id}-img-${idx}`}
                          type="button"
                          onClick={() => setPreviewImageUrl(img.url)}
                          className="rounded-box overflow-hidden border border-base-300 hover:opacity-90 transition cursor-pointer"
                        >
                          <Image
                            src={img.url}
                            alt={`Review photo ${idx + 1}`}
                            width={88}
                            height={88}
                            unoptimized
                            className="w-20 h-20 sm:w-22 sm:h-22 object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="flex justify-center pt-2">
            <div className="join">
              <button
                type="button"
                className="btn btn-sm join-item"
                disabled={!pagination.hasPrevPage}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Prev
              </button>
              <span className="btn btn-sm join-item no-animation pointer-events-none">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                type="button"
                className="btn btn-sm join-item"
                disabled={!pagination.hasNextPage}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add Your Review Section */}
      <div className="pt-4 border-t border-base-300 space-y-4">
        <div>
          <h3 className="text-lg font-bold">Add your review</h3>
          <p className="text-xs text-base-content/70">
            Your email address will not be published. Required fields are
            marked*
          </p>
        </div>

        {viewer?.myReview ? (
          <div
            className={`alert text-sm ${
              viewer.myReview.status === "approved"
                ? "alert-success"
                : viewer.myReview.status === "rejected"
                  ? "alert-error"
                  : "alert-info"
            }`}
          >
            <span>
              {viewer.myReview.status === "approved"
                ? "Thank you! Your review has been published."
                : viewer.myReview.status === "rejected"
                  ? "Your submitted review was not approved by moderation."
                  : "Your review has been submitted and is pending admin approval."}
            </span>
          </div>
        ) : !viewer?.isAuthenticated ? (
          <div className="p-4 rounded-box bg-base-200/70 border border-base-300 flex flex-wrap items-center justify-between gap-3 text-sm">
            <span className="text-base-content/80">
              Please log in with the account you used to purchase this product
              to write a review.
            </span>
            <Link
              href="/login"
              className="btn btn-sm btn-brand-primary rounded-full"
            >
              Login to Review
            </Link>
          </div>
        ) : !viewer.hasDeliveredOrder ? (
          <div className="p-4 rounded-box bg-base-200/70 border border-base-300 text-sm text-base-content/75">
            Only customers who have received delivery of this product can leave
            a review.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="form-control w-full">
                <label className="label pt-0">
                  <span className="label-text font-medium text-xs">
                    Name *
                  </span>
                </label>
                <input
                  type="text"
                  value={user?.displayName || "Verified Customer"}
                  readOnly
                  className="input input-bordered w-full bg-base-200/60 text-sm"
                />
              </div>
              <div className="form-control w-full">
                <label className="label pt-0">
                  <span className="label-text font-medium text-xs">
                    Email *
                  </span>
                </label>
                <input
                  type="email"
                  value={user?.email || ""}
                  readOnly
                  className="input input-bordered w-full bg-base-200/60 text-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block font-medium text-xs">Your Rating *</label>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => {
                  const active = (hoverRating || rating) >= star;
                  return (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setRating(star)}
                      aria-label={`Rate ${star} stars`}
                      className="cursor-pointer transition-transform hover:scale-110"
                    >
                      {active ? (
                        <FaStar className="size-5 text-amber-400" />
                      ) : (
                        <FaRegStar className="size-5 text-base-300" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="form-control w-full">
              <label className="label pt-0">
                <span className="label-text font-medium text-xs">
                  Add Review Title *
                </span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Write Title here"
                maxLength={120}
                required
                className="input input-bordered w-full text-sm"
              />
            </div>

            <div className="form-control w-full">
              <label className="label pt-0">
                <span className="label-text font-medium text-xs">
                  Add Detailed Review *
                </span>
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Write here"
                rows={4}
                maxLength={2000}
                required
                className="textarea textarea-bordered w-full text-sm"
              />
            </div>

            {/* Image Upload */}
            <div className="space-y-2">
              <label className="block font-medium text-xs">
                Photo (Optional)
              </label>
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handleFilesSelected(e.dataTransfer.files);
                }}
                className="border-2 border-dashed border-base-300 rounded-box p-6 text-center hover:border-brand-primary/60 transition"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => handleFilesSelected(e.target.files)}
                />
                <div className="flex flex-col items-center gap-1.5 text-sm">
                  <LuImagePlus className="size-6 text-base-content/50" />
                  <p className="text-xs text-base-content/60">
                    Drag a Photo (up to {MAX_IMAGES} images)
                  </p>
                  <button
                    type="button"
                    disabled={
                      uploadingImage || uploadedImages.length >= MAX_IMAGES
                    }
                    onClick={() => fileInputRef.current?.click()}
                    className="font-semibold text-xs text-brand-primary underline cursor-pointer disabled:opacity-50"
                  >
                    {uploadingImage ? "Uploading..." : "Browse"}
                  </button>
                </div>
              </div>

              {uploadedImages.length > 0 && (
                <div className="flex flex-wrap gap-3 pt-1">
                  {uploadedImages.map((img, idx) => (
                    <div
                      key={`${img.url}-${idx}`}
                      className="relative w-20 h-20 rounded-box overflow-hidden border border-base-300"
                    >
                      <Image
                        src={img.url}
                        alt={`Upload preview ${idx + 1}`}
                        width={80}
                        height={80}
                        unoptimized
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(idx)}
                        aria-label="Remove photo"
                        className="btn btn-xs btn-circle btn-error absolute top-1 right-1"
                      >
                        <LuX className="size-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting || uploadingImage}
              className="btn btn-brand-primary rounded-full px-8"
            >
              {submitting ? (
                <>
                  <span className="loading loading-spinner loading-xs" />
                  Submitting...
                </>
              ) : (
                "Submit"
              )}
            </button>
          </form>
        )}
      </div>

      {/* Image Lightbox Modal */}
      {previewImageUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setPreviewImageUrl(null)}
        >
          <div
            className="relative max-w-2xl w-full bg-base-100 rounded-box p-2"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreviewImageUrl(null)}
              className="btn btn-sm btn-circle btn-ghost absolute top-3 right-3 bg-base-100/80"
              aria-label="Close preview"
            >
              <LuX className="size-4" />
            </button>
            <Image
              src={previewImageUrl}
              alt="Review image preview"
              width={800}
              height={800}
              unoptimized
              className="w-full max-h-[80vh] object-contain rounded-box"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductReviews;

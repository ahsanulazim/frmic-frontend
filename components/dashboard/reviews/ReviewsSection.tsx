"use client";

import {
  deleteAdminReview,
  getAdminReviews,
  updateAdminReviewStatus,
  type AdminReviewItem,
  type GetAdminReviewsResponse,
  type ReviewStatus,
} from "@/api/reviews";
import axios from "axios";
import moment from "moment";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { FaRegStar, FaStar } from "react-icons/fa6";
import { LuCheck, LuSearch, LuTrash2, LuX } from "react-icons/lu";
import { toast } from "sonner";

type StatusFilter = "all" | ReviewStatus;

const STATUS_BADGE_MAP: Record<ReviewStatus, string> = {
  pending: "badge-warning",
  approved: "badge-success",
  rejected: "badge-error",
};

const ReviewsSection = () => {
  const [data, setData] = useState<GetAdminReviewsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("pending");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [actionId, setActionId] = useState<string | null>(null);
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchReviews = useCallback(async () => {
    try {
      const res = await getAdminReviews({
        status: statusFilter,
        search: debouncedSearch,
        page,
        limit: 12,
      });
      setData(res);
    } catch {
      toast.error("Failed to fetch reviews");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, debouncedSearch, page]);

  useEffect(() => {
    let cancelled = false;
    getAdminReviews({
      status: statusFilter,
      search: debouncedSearch,
      page,
      limit: 12,
    })
      .then((res) => {
        if (!cancelled) {
          setData(res);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          toast.error("Failed to fetch reviews");
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [statusFilter, debouncedSearch, page]);

  const handleStatusChange = async (reviewId: string, status: ReviewStatus) => {
    setActionId(reviewId);
    try {
      const res = await updateAdminReviewStatus(reviewId, status);
      toast.success(res.message);
      await fetchReviews();
    } catch (err: unknown) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.message
        : undefined;
      toast.error(message || "Failed to update status");
    } finally {
      setActionId(null);
    }
  };

  const handleDelete = async (reviewId: string) => {
    setActionId(reviewId);
    try {
      const res = await deleteAdminReview(reviewId);
      toast.success(res.message);
      await fetchReviews();
    } catch (err: unknown) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.message
        : undefined;
      toast.error(message || "Failed to delete review");
    } finally {
      setActionId(null);
    }
  };

  const counts = data?.counts ?? {
    all: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  };
  const reviews: AdminReviewItem[] = data?.reviews ?? [];
  const pagination = data?.pagination;

  const filterTabs: { key: StatusFilter; label: string; count: number }[] = [
    { key: "pending", label: "Pending", count: counts.pending },
    { key: "approved", label: "Approved", count: counts.approved },
    { key: "rejected", label: "Rejected", count: counts.rejected },
    { key: "all", label: "All", count: counts.all },
  ];

  return (
    <section className="bg-base-100 border border-base-300 rounded-box p-4 sm:p-5 space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {filterTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setStatusFilter(tab.key);
                setPage(1);
              }}
              className={`btn btn-sm ${
                statusFilter === tab.key
                  ? "bg-brand-primary text-white border-brand-primary"
                  : "btn-ghost border border-base-300"
              }`}
            >
              {tab.label}
              <span className="badge badge-sm badge-soft">{tab.count}</span>
            </button>
          ))}
        </div>

        <label className="input input-sm input-bordered flex items-center gap-2 w-full sm:w-64">
          <LuSearch className="size-4 opacity-60" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title or comment..."
            className="grow"
          />
        </label>
      </div>

      {/* Table */}
      {loading ? (
        <div className="py-12 flex justify-center">
          <span className="loading loading-spinner loading-md text-brand-primary" />
        </div>
      ) : reviews.length === 0 ? (
        <div className="py-12 text-center text-sm opacity-60">
          No reviews found for this filter.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="table table-sm">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Product</th>
                <th>Review</th>
                <th>Status</th>
                <th>Date</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {reviews.map((review) => {
                const isBusy = actionId === review._id;
                const productHref = review.productId
                  ? `/frames/${review.productId.categorySlug || "all"}/${review.productId.slug}`
                  : "#";

                return (
                  <tr key={review._id} className="align-top">
                    <td>
                      <div className="flex items-center gap-2.5 min-w-40">
                        <div className="avatar placeholder">
                          <div className="w-8 h-8 rounded-full bg-base-200 text-xs font-bold flex items-center justify-center overflow-hidden">
                            {review.userId?.avatar ? (
                              <Image
                                src={review.userId.avatar}
                                alt={review.userId.name}
                                width={32}
                                height={32}
                                unoptimized
                                className="w-8 h-8 object-cover"
                              />
                            ) : (
                              <span>
                                {(review.userId?.name || "U")
                                  .charAt(0)
                                  .toUpperCase()}
                              </span>
                            )}
                          </div>
                        </div>
                        <div>
                          <div className="font-semibold text-xs">
                            {review.userId?.name || "Unknown"}
                          </div>
                          <div className="text-[11px] opacity-60">
                            {review.userId?.email || ""}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="min-w-44">
                      {review.productId ? (
                        <Link
                          href={productHref}
                          target="_blank"
                          className="font-medium text-xs hover:text-brand-primary hover:underline line-clamp-2"
                        >
                          {review.productId.title}
                        </Link>
                      ) : (
                        <span className="text-xs opacity-50">
                          Deleted Product
                        </span>
                      )}
                    </td>

                    <td className="min-w-72 max-w-md space-y-1.5">
                      <div className="flex items-center gap-1 text-amber-400">
                        {[1, 2, 3, 4, 5].map((star) =>
                          star <= review.rating ? (
                            <FaStar key={star} className="size-3.5" />
                          ) : (
                            <FaRegStar
                              key={star}
                              className="size-3.5 text-base-300"
                            />
                          ),
                        )}
                        <span className="text-xs font-semibold text-base-content ml-1">
                          {review.rating.toFixed(1)}
                        </span>
                      </div>
                      <p className="font-bold text-xs">{review.title}</p>
                      <p className="text-xs opacity-80 whitespace-pre-line line-clamp-3">
                        {review.comment}
                      </p>
                      {review.images && review.images.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {review.images.map((img, idx) => (
                            <button
                              key={`${review._id}-img-${idx}`}
                              type="button"
                              onClick={() => setPreviewImageUrl(img.url)}
                              className="rounded overflow-hidden border border-base-300 cursor-pointer"
                            >
                              <Image
                                src={img.url}
                                alt={`Review image ${idx + 1}`}
                                width={40}
                                height={40}
                                unoptimized
                                className="w-10 h-10 object-cover"
                              />
                            </button>
                          ))}
                        </div>
                      )}
                    </td>

                    <td>
                      <span
                        className={`badge badge-soft badge-sm capitalize ${STATUS_BADGE_MAP[review.status]}`}
                      >
                        {review.status}
                      </span>
                    </td>

                    <td className="text-xs opacity-70 whitespace-nowrap">
                      {moment(review.createdAt).format("MMM D, YYYY")}
                    </td>

                    <td className="text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {review.status !== "approved" && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              handleStatusChange(review._id, "approved")
                            }
                            title="Approve Review"
                            className="btn btn-xs btn-success btn-soft"
                          >
                            <LuCheck className="size-3.5" />
                            Approve
                          </button>
                        )}
                        {review.status !== "rejected" && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              handleStatusChange(review._id, "rejected")
                            }
                            title="Reject Review"
                            className="btn btn-xs btn-warning btn-soft"
                          >
                            <LuX className="size-3.5" />
                            Reject
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDelete(review._id)}
                          title="Delete Review"
                          className="btn btn-xs btn-error btn-soft btn-square"
                        >
                          <LuTrash2 className="size-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex justify-end pt-2">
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

      {/* Image Preview Modal */}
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
    </section>
  );
};

export default ReviewsSection;

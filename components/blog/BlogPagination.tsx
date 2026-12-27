"use client";

import { useRouter } from "next/navigation";
import Pagination from "@/components/layout/Pagination";

interface BlogPaginationProps {
  currentPage: number;
  totalPages: number;
  category?: string;
  search?: string;
}

const BlogPagination = ({
  currentPage,
  totalPages,
  category,
  search,
}: BlogPaginationProps) => {
  const router = useRouter();

  const handlePageChange = (page: number) => {
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    if (search) params.set("search", search);
    if (page > 1) params.set("page", String(page));
    const qs = params.toString();
    router.push(qs ? `/blog?${qs}` : "/blog");
  };

  return (
    <Pagination
      currentPage={currentPage}
      totalPages={totalPages}
      onPageChange={handlePageChange}
      className="justify-center pt-4"
    />
  );
};

export default BlogPagination;

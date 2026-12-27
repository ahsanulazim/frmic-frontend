import Link from "next/link";
import { getPublicBlogCategories } from "@/api/blogCategories";
import { getPublicBlogs } from "@/api/blogs";
import BlogCard from "./BlogCard";
import BlogPagination from "./BlogPagination";
import BlogSidebar from "./BlogSidebar";

interface BlogListingContentProps {
  searchParams: Promise<{
    page?: string;
    category?: string;
    search?: string;
  }>;
}

const BlogListingContent = async ({
  searchParams,
}: BlogListingContentProps) => {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const category = params.category?.trim() || "";
  const search = params.search?.trim() || "";

  const [blogsRes, categories, recentRes] = await Promise.all([
    getPublicBlogs({ page, limit: 6, category, search }),
    getPublicBlogCategories(),
    getPublicBlogs({ page: 1, limit: 3 }),
  ]);

  const blogs = blogsRes.blogs;
  const pagination = blogsRes.pagination;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-7 gap-10 items-start">
      <div className="lg:col-span-5 space-y-10">
        {(category || search) && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-base-200/70 px-4 py-2.5 text-xs">
            <span>
              Showing {pagination.total} result
              {pagination.total === 1 ? "" : "s"}
              {category ? ` in "${category}"` : ""}
              {search ? ` for "${search}"` : ""}
            </span>
            <Link
              href="/blog"
              className="font-semibold text-brand-primary hover:underline"
            >
              Reset filters
            </Link>
          </div>
        )}

        {blogs.length === 0 ? (
          <div className="rounded-2xl border border-base-200 bg-base-100 p-12 text-center space-y-3">
            <p className="text-base font-semibold">No articles found</p>
            <p className="text-xs text-base-content/65">
              Try clearing your search or choosing a different category.
            </p>
            {(category || search) && (
              <Link
                href="/blog"
                className="btn btn-sm bg-brand-primary text-white border-0"
              >
                View All Blogs
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-10 lg:col-span-5">
            {blogs.map((blog) => (
              <BlogCard key={blog._id} blog={blog} variant="featured" />
            ))}
          </div>
        )}

        <BlogPagination
          currentPage={pagination.page}
          totalPages={pagination.totalPages}
          category={category}
          search={search}
        />
      </div>

      <BlogSidebar
        categories={categories}
        recentPosts={recentRes.blogs}
        activeCategorySlug={category}
        searchQuery={search}
      />
    </div>
  );
};

export default BlogListingContent;

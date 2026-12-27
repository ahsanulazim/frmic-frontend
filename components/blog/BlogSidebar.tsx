import Link from "next/link";
import moment from "moment";
import { LuFileText, LuSearch } from "react-icons/lu";
import type { BlogCategory } from "@/api/blogCategories";
import type { DashboardBlog } from "@/api/blogs";
import BlogPromoCard from "./BlogPromoCard";

interface BlogSidebarProps {
  categories: BlogCategory[];
  recentPosts: DashboardBlog[];
  activeCategorySlug?: string;
  searchQuery?: string;
}

const BlogSidebar = ({
  categories,
  recentPosts,
  activeCategorySlug = "",
  searchQuery = "",
}: BlogSidebarProps) => {
  return (
    <aside className="space-y-7 lg:sticky lg:top-24 col-span-2">
      {/* Search */}
      <div className="space-y-3">
        <h3 className="border-l-2 border-brand-primary pl-2.5 text-sm font-bold tracking-tight">
          Search
        </h3>
        <form action="/blog" method="GET" className="relative">
          {activeCategorySlug && (
            <input type="hidden" name="category" value={activeCategorySlug} />
          )}
          <input
            type="text"
            name="search"
            defaultValue={searchQuery}
            placeholder="Search"
            className="input input-bordered input-sm w-full pr-9 rounded-lg bg-base-100"
          />
          <button
            type="submit"
            aria-label="Search blogs"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-base-content/60 hover:text-brand-primary"
          >
            <LuSearch className="size-4" />
          </button>
        </form>
      </div>

      {/* Popular Category */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="border-l-2 border-brand-primary pl-2.5 text-sm font-bold tracking-tight">
            Popular Category
          </h3>
          {activeCategorySlug && (
            <Link
              href={
                searchQuery
                  ? `/blog?search=${encodeURIComponent(searchQuery)}`
                  : "/blog"
              }
              className="text-xs text-brand-primary hover:underline"
            >
              Clear
            </Link>
          )}
        </div>

        <div className="space-y-2">
          {categories.length === 0 ? (
            <p className="text-xs text-base-content/60">No categories yet.</p>
          ) : (
            categories.map((cat) => {
              const isActive = cat.slug === activeCategorySlug;
              const params = new URLSearchParams();
              if (!isActive) params.set("category", cat.slug);
              if (searchQuery) params.set("search", searchQuery);
              const href = params.toString()
                ? `/blog?${params.toString()}`
                : "/blog";

              return (
                <Link
                  key={cat._id}
                  href={href}
                  className={`flex items-center justify-between rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors ${
                    isActive
                      ? "border-brand-primary bg-brand-primary text-white"
                      : "border-base-200 bg-base-100 text-base-content/80 hover:border-brand-primary/50 hover:text-brand-primary"
                  }`}
                >
                  <span>{cat.name}</span>
                  {typeof cat.blogCount === "number" && (
                    <span
                      className={`text-[11px] ${
                        isActive ? "text-white/85" : "text-base-content/50"
                      }`}
                    >
                      ({cat.blogCount})
                    </span>
                  )}
                </Link>
              );
            })
          )}
        </div>
      </div>

      {/* Recent Post */}
      {recentPosts.length > 0 && (
        <div className="space-y-3">
          <h3 className="border-l-2 border-brand-primary pl-2.5 text-sm font-bold tracking-tight">
            Recent Post
          </h3>
          <div className="space-y-3">
            {recentPosts.map((post) => (
              <Link
                key={post._id}
                href={`/blog/${post.slug}`}
                className="group flex items-start gap-3"
              >
                <div className="size-14 shrink-0 overflow-hidden rounded-lg bg-base-200 border border-base-200">
                  {post.coverImage?.url ? (
                    <img
                      src={post.coverImage.url}
                      alt={post.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center opacity-30">
                      <LuFileText className="size-4" />
                    </div>
                  )}
                </div>
                <div className="min-w-0 space-y-1">
                  <h4 className="text-xs font-semibold leading-snug line-clamp-2 group-hover:text-brand-primary transition-colors">
                    {post.title}
                  </h4>
                  <p className="text-[11px] text-base-content/55">
                    {moment(post.publishedAt || post.createdAt).format(
                      "DD MMMM YYYY",
                    )}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Framic Promo CTA */}
      <BlogPromoCard />
    </aside>
  );
};

export default BlogSidebar;

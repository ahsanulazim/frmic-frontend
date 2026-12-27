import Link from "next/link";
import moment from "moment";
import type { DashboardBlog } from "@/api/blogs";

interface BlogDetailHeroProps {
  blog: DashboardBlog;
}

const BlogDetailHero = ({ blog }: BlogDetailHeroProps) => {
  const authorName = blog.author?.name || "Framic Team";
  const initials = authorName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const displayDate = moment(blog.publishedAt || blog.createdAt).format(
    "DD MMMM YYYY",
  );

  return (
    <div className="space-y-6">
      {blog.coverImage?.url && (
        <div className="overflow-hidden rounded-2xl border border-base-200 bg-base-200 aspect-video">
          <img
            src={blog.coverImage.url}
            alt={blog.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="max-w-3xl mx-auto text-center space-y-4">
        {blog.category?.name && (
          <div>
            <Link
              href={`/blog?category=${blog.category.slug}`}
              className="inline-block rounded-full bg-brand-secondary px-4 py-1 text-xs font-semibold text-white hover:opacity-90 transition-opacity"
            >
              {blog.category.name}
            </Link>
          </div>
        )}

        <h1 className="text-2xl sm:text-4xl font-bold tracking-tight leading-tight">
          {blog.title}
        </h1>

        <div className="flex items-center justify-center gap-3 pt-1">
          <div className="flex size-9 items-center justify-center rounded-full bg-brand-primary/15 text-brand-primary text-xs font-bold">
            {initials || "FR"}
          </div>
          <div className="text-left text-xs">
            <p className="font-semibold text-base-content">
              Written by {authorName}
            </p>
            <p className="text-base-content/60">
              {displayDate} &nbsp;|&nbsp; {blog.readingTime || 1} min Read
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BlogDetailHero;

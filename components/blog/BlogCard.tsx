import Link from "next/link";
import moment from "moment";
import { LuArrowUpRight, LuFileText } from "react-icons/lu";
import type { DashboardBlog } from "@/api/blogs";

interface BlogCardProps {
  blog: DashboardBlog;
  variant?: "featured" | "compact";
}

const BlogCard = ({ blog, variant = "featured" }: BlogCardProps) => {
  const isCompact = variant === "compact";
  const displayDate = moment(blog.publishedAt || blog.createdAt).format(
    "DD MMMM YYYY",
  );

  return (
    <article className="group space-y-3.5">
      <Link
        href={`/blog/${blog.slug}`}
        className={`relative block overflow-hidden rounded-2xl bg-base-200 border border-base-200 ${
          isCompact ? "aspect-16/10" : "aspect-video"
        }`}
      >
        {blog.coverImage?.url ? (
          <img
            src={blog.coverImage.url}
            alt={blog.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center opacity-25">
            <LuFileText className="size-10" />
          </div>
        )}

        {/* Hover center arrow */}
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/15 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <span className="flex size-12 items-center justify-center rounded-full bg-brand-primary text-white shadow-lg transition-transform duration-300 group-hover:scale-105">
            <LuArrowUpRight className="size-5" />
          </span>
        </span>

        {/* Bottom-left category badge */}
        {blog.category?.name && (
          <span className="absolute bottom-3 left-3 rounded-full bg-brand-secondary px-3 py-1 text-xs font-semibold text-white shadow-xs">
            {blog.category.name}
          </span>
        )}
      </Link>

      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2 text-xs text-base-content/65">
          <span className="font-medium text-base-content/80">
            {blog.author?.name || "Framic Team"}
          </span>
          <span className="inline-block size-1.5 rounded-full bg-brand-primary" />
          <time dateTime={blog.publishedAt || blog.createdAt}>
            {displayDate}
          </time>
        </div>

        <h3
          className={`font-bold leading-snug tracking-tight transition-colors group-hover:text-brand-primary ${
            isCompact
              ? "text-base sm:text-lg line-clamp-2"
              : "text-xl sm:text-2xl"
          }`}
        >
          <Link href={`/blog/${blog.slug}`}>{blog.title}</Link>
        </h3>

        {!isCompact && blog.excerpt && (
          <p className="text-sm text-base-content/70 line-clamp-2 leading-relaxed">
            {blog.excerpt}
          </p>
        )}

        <div>
          <Link
            href={`/blog/${blog.slug}`}
            className="inline-block text-xs sm:text-sm font-semibold text-brand-primary underline underline-offset-4 hover:opacity-80 transition-opacity"
          >
            Read More
          </Link>
        </div>
      </div>
    </article>
  );
};

export default BlogCard;

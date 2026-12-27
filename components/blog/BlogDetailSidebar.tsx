import Link from "next/link";
import type { BlogCategory } from "@/api/blogCategories";
import type { TocHeading } from "@/lib/blogContent";
import BlogPromoCard from "./BlogPromoCard";

interface BlogDetailSidebarProps {
  categories: BlogCategory[];
  headings: TocHeading[];
}

const BlogDetailSidebar = ({
  categories,
  headings,
}: BlogDetailSidebarProps) => {
  return (
    <aside className="space-y-7 lg:sticky lg:top-24">
      {/* Filter by Categories */}
      {categories.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-bold tracking-tight">
            Filter by Categories
          </h3>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                href={`/blog?category=${cat.slug}`}
                className="rounded-lg border border-base-200 bg-base-100 px-3 py-1.5 text-xs font-medium text-base-content/75 hover:border-brand-primary hover:text-brand-primary transition-colors"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Table of Content */}
      {headings.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-bold tracking-tight">
            Table of Content
          </h3>
          <nav aria-label="Table of contents">
            <ul className="space-y-2 border-l border-base-200 pl-3">
              {headings.map((heading) => (
                <li
                  key={heading.id}
                  className={heading.level === 3 ? "pl-3" : ""}
                >
                  <a
                    href={`#${heading.id}`}
                    className="block text-xs leading-relaxed text-base-content/70 hover:text-brand-primary transition-colors"
                  >
                    {heading.text}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      )}

      {/* Promo Card */}
      <BlogPromoCard />
    </aside>
  );
};

export default BlogDetailSidebar;

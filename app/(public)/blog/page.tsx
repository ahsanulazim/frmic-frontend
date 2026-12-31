import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { DEFAULT_OG_IMAGE, SITE_NAME } from "@/lib/seo";
import BlogListingContent from "@/components/blog/BlogListingContent";
import BlogListingSkeleton from "@/components/blog/BlogListingSkeleton";

const BLOG_DESCRIPTION =
  "Explore framing guides, home decor inspiration, wall art tips, and the latest updates from Framic.";

export const metadata: Metadata = {
  title: "Blog",
  description: BLOG_DESCRIPTION,
  alternates: {
    canonical: "/blog",
  },
  openGraph: {
    title: `Blog | ${SITE_NAME}`,
    description: BLOG_DESCRIPTION,
    url: "/blog",
    type: "website",
    images: [{ url: DEFAULT_OG_IMAGE }],
  },
  twitter: {
    card: "summary_large_image",
    title: `Blog | ${SITE_NAME}`,
    description: BLOG_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
};

interface BlogPageProps {
  searchParams: Promise<{
    page?: string;
    category?: string;
    search?: string;
  }>;
}

const BlogPage = ({ searchParams }: BlogPageProps) => {
  return (
    <div data-theme="light">
      <section className="bg-[#faf7f5] border-b border-base-200">
        <div className="max-w-360 mx-auto px-5 pt-28 pb-10 text-center space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Our Blog</h1>
          <nav
            aria-label="Breadcrumb"
            className="text-xs sm:text-sm text-base-content/65 flex items-center justify-center gap-1.5"
          >
            <Link
              href="/"
              className="hover:text-brand-primary transition-colors"
            >
              Home
            </Link>
            <span>/</span>
            <span className="text-base-content font-medium">Our Blog</span>
          </nav>
        </div>
      </section>

      <section className="max-w-360 mx-auto px-5 py-10 sm:py-14 space-y-10">
        <div className="text-center">
          <p className="text-sm opacity-70 text-balance">News &amp; Blogs</p>
          <h2 className="text-xl sm:text-3xl font-bold mt-1">
            Our Latest{" "}
            <span className="text-brand-primary">News &amp; Blogs</span>
          </h2>
        </div>

        <Suspense fallback={<BlogListingSkeleton />}>
          <BlogListingContent searchParams={searchParams} />
        </Suspense>
      </section>
    </div>
  );
};

export default BlogPage;

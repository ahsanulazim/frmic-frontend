import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import type { DashboardBlog } from "@/api/blogs";
import {
  DEFAULT_OG_IMAGE,
  NOINDEX_ROBOTS,
  SITE_NAME,
} from "@/lib/seo";
import BlogDetailContent from "@/components/blog/BlogDetailContent";
import BlogDetailSkeleton from "@/components/blog/BlogDetailSkeleton";

interface BlogDetailPageProps {
  params: Promise<{ slug: string }>;
}

async function getCachedBlogForMetadata(
  slug: string,
): Promise<DashboardBlog | null> {
  "use cache";
  const baseUrl =
    process.env.API_URL ||
    process.env.NEXT_PUBLIC_SERVER_URL ||
    "http://localhost:5000";
  try {
    const res = await fetch(
      `${baseUrl}/api/blogs/${encodeURIComponent(slug)}`,
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { blog?: DashboardBlog };
    return data.blog ?? null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: BlogDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const blog = await getCachedBlogForMetadata(slug);
  if (!blog) {
    return {
      title: "Blog Not Found",
      robots: NOINDEX_ROBOTS,
    };
  }

  const title = blog.seo?.metaTitle || blog.title;
  const description = blog.seo?.metaDescription || blog.excerpt || "";
  const imageUrl = blog.coverImage?.url || DEFAULT_OG_IMAGE;
  const canonicalPath = `/blog/${slug}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url: canonicalPath,
      type: "article",
      images: [{ url: imageUrl }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE_NAME}`,
      description,
      images: [imageUrl],
    },
  };
}

const BlogDetailPage = ({ params }: BlogDetailPageProps) => {
  return (
    <div data-theme="light">
      <section className="bg-[#faf7f5] border-b border-base-200">
        <div className="max-w-360 mx-auto px-5 pt-28 pb-10 text-center space-y-2">
          <p className="text-3xl font-bold tracking-tight">Blog Details</p>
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
            <Link
              href="/blog"
              className="hover:text-brand-primary transition-colors"
            >
              Blog
            </Link>
            <span>/</span>
            <span className="text-base-content font-medium">Blog Details</span>
          </nav>
        </div>
      </section>

      <Suspense fallback={<BlogDetailSkeleton />}>
        <BlogDetailContent params={params} />
      </Suspense>
    </div>
  );
};

export default BlogDetailPage;

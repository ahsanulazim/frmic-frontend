import { notFound } from "next/navigation";
import { getPublicBlogBySlug } from "@/api/blogs";
import { getPublicBlogCategories } from "@/api/blogCategories";
import { processBlogHtml } from "@/lib/blogContent";
import {
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  SITE_URL,
  serializeJsonLd,
  toAbsoluteUrl,
} from "@/lib/seo";
import BlogDetailHero from "./BlogDetailHero";
import BlogShareBar from "./BlogShareBar";
import BlogArticleContent from "./BlogArticleContent";
import BlogDetailSidebar from "./BlogDetailSidebar";
import RelatedBlogs from "./RelatedBlogs";

interface BlogDetailContentProps {
  params: Promise<{ slug: string }>;
}

const BlogDetailContent = async ({ params }: BlogDetailContentProps) => {
  const { slug } = await params;
  const [data, categories] = await Promise.all([
    getPublicBlogBySlug(slug),
    getPublicBlogCategories(),
  ]);

  if (!data?.blog) {
    notFound();
  }

  const { blog, relatedBlogs } = data;
  const { htmlWithIds, headings } = processBlogHtml(blog.content);

  const blogUrl = `${SITE_URL}/blog/${blog.slug}`;
  const imageUrl = toAbsoluteUrl(blog.coverImage?.url || DEFAULT_OG_IMAGE);
  const blogJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: blog.title,
        description: blog.seo?.metaDescription || blog.excerpt || blog.title,
        image: [imageUrl],
        datePublished: blog.publishedAt || blog.createdAt,
        dateModified: blog.updatedAt || blog.publishedAt || blog.createdAt,
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": blogUrl,
        },
        author: {
          "@type": "Person",
          name: blog.author?.name || `${SITE_NAME} Editorial`,
        },
        publisher: {
          "@type": "Organization",
          "@id": `${SITE_URL}/#organization`,
          name: SITE_NAME,
          logo: {
            "@type": "ImageObject",
            url: toAbsoluteUrl("/brand/logo.svg"),
          },
        },
        ...(blog.category?.name ? { articleSection: blog.category.name } : {}),
        ...(blog.tags?.length ? { keywords: blog.tags.join(", ") } : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          {
            "@type": "ListItem",
            position: 2,
            name: "Blog",
            item: `${SITE_URL}/blog`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: blog.title,
            item: blogUrl,
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(blogJsonLd) }}
      />
      <article className="max-w-360 mx-auto px-5 py-10 sm:py-14 grid grid-cols-1 lg:grid-cols-[56px_1fr_280px] gap-8 lg:gap-10 items-start">
        <BlogShareBar title={blog.title} slug={blog.slug} />
        <div>
          <BlogDetailHero blog={blog} />
          <BlogArticleContent html={htmlWithIds} tags={blog.tags} />
        </div>

        <BlogDetailSidebar categories={categories} headings={headings} />
      </article>

      <RelatedBlogs blogs={relatedBlogs} />
    </>
  );
};

export default BlogDetailContent;

import { notFound } from "next/navigation";
import { getPublicBlogBySlug } from "@/api/blogs";
import { getPublicBlogCategories } from "@/api/blogCategories";
import { processBlogHtml } from "@/lib/blogContent";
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

  return (
    <>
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

import type { DashboardBlog } from "@/api/blogs";
import BlogCard from "./BlogCard";

interface RelatedBlogsProps {
  blogs: DashboardBlog[];
}

const RelatedBlogs = ({ blogs }: RelatedBlogsProps) => {
  if (blogs.length === 0) return null;

  return (
    <section className="max-w-360 mx-auto px-5 py-12 sm:py-16 border-t border-base-200 space-y-8">
      <div className="text-center">
        <p className="text-sm opacity-70">Related News &amp; Blogs</p>
        <h2 className="text-2xl sm:text-3xl font-bold mt-1">
          Latest Related{" "}
          <span className="text-brand-primary">News &amp; Blogs</span>
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
        {blogs.map((blog) => (
          <BlogCard key={blog._id} blog={blog} variant="compact" />
        ))}
      </div>
    </section>
  );
};

export default RelatedBlogs;

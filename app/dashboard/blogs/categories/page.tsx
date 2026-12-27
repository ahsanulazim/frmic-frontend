import Link from "next/link";
import { LuLayoutDashboard } from "react-icons/lu";
import BlogCategoriesManager from "@/components/dashboard/blogs/BlogCategoriesManager";

const BlogCategoriesPage = () => {
  return (
    <main className="space-y-6">
      <section>
        <header>
          <div className="breadcrumbs text-sm">
            <ul>
              <li>
                <Link href="/dashboard">
                  <LuLayoutDashboard />
                </Link>
              </li>
              <li>
                <Link href="/dashboard/blogs">Blogs</Link>
              </li>
              <li>Categories</li>
            </ul>
          </div>
          <h1 className="text-3xl font-bold">Blog Categories</h1>
          <p className="text-xs opacity-70">
            Create, edit, and organize categories for your blog posts
          </p>
        </header>
      </section>

      <BlogCategoriesManager />
    </main>
  );
};

export default BlogCategoriesPage;

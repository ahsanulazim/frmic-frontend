import Link from "next/link";
import { LuLayoutDashboard } from "react-icons/lu";
import BlogsManager from "@/components/dashboard/blogs/BlogsManager";

const BlogsPage = () => {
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
              <li>Blogs</li>
            </ul>
          </div>
          <h1 className="text-3xl font-bold">Blogs</h1>
          <p className="text-xs opacity-70">
            Write, edit, and publish articles with AI assistance
          </p>
        </header>
      </section>

      <BlogsManager />
    </main>
  );
};

export default BlogsPage;

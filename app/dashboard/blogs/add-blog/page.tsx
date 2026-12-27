import Link from "next/link";
import { LuLayoutDashboard } from "react-icons/lu";
import BlogForm from "@/components/dashboard/blogs/BlogForm";

const AddBlogPage = () => {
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
              <li>Write Blog</li>
            </ul>
          </div>
          <h1 className="text-3xl font-bold">Write New Blog</h1>
          <p className="text-xs opacity-70">
            Create an article manually or draft with Gemini AI
          </p>
        </header>
      </section>

      <BlogForm />
    </main>
  );
};

export default AddBlogPage;

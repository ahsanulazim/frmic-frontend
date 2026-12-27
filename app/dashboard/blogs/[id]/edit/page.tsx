"use client";

import { use } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { LuLayoutDashboard } from "react-icons/lu";
import { getAdminBlogById } from "@/api/blogs";
import BlogForm from "@/components/dashboard/blogs/BlogForm";

const EditBlogPage = ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = use(params);

  const { data: blog, isLoading, isError } = useQuery({
    queryKey: ["admin-blog", id],
    queryFn: () => getAdminBlogById(id),
    enabled: Boolean(id),
  });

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
              <li>Edit Blog</li>
            </ul>
          </div>
          <h1 className="text-3xl font-bold">Edit Blog</h1>
          <p className="text-xs opacity-70">
            Update article content, cover image, SEO, or publish status
          </p>
        </header>
      </section>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <span className="loading loading-spinner loading-lg" />
        </div>
      ) : isError || !blog ? (
        <div className="alert alert-error">
          <span>Blog not found or failed to load.</span>
          <Link href="/dashboard/blogs" className="btn btn-xs">
            Back to Blogs
          </Link>
        </div>
      ) : (
        <BlogForm initialBlog={blog} />
      )}
    </main>
  );
};

export default EditBlogPage;

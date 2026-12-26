import Link from "next/link";

const page = () => {
  return (
    <div data-theme="light">
      <section className=" bg-[#faf7f5] border-b border-base-200">
        <div className="max-w-360 mx-auto px-5 pt-28 pb-10 text-center space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Blog</h1>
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
            <span className="text-base-content font-medium">Blog</span>
          </nav>
        </div>
      </section>
      <section className="max-w-360 mx-auto px-5 py-10 sm:py-14">
        <div className="text-center">
          <p className="text-[10px] sm:text-sm opacity-70 text-balance">
            News and Blogs
          </p>
          <h2
            id="our-categories-heading"
            className="text-xl sm:text-3xl font-bold mt-1"
          >
            Our Latest{" "}
            <span className="text-brand-primary">News and Blogs</span>
          </h2>
        </div>
      </section>
    </div>
  );
};

export default page;

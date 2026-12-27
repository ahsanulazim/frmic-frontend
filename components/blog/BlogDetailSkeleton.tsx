const BlogDetailSkeleton = () => {
  return (
    <article className="max-w-360 mx-auto px-5 py-10 sm:py-14 space-y-12 animate-pulse">
      <div className="space-y-6">
        <div className="aspect-16/9 sm:aspect-16/7 w-full rounded-2xl bg-base-200" />
        <div className="max-w-3xl mx-auto flex flex-col items-center space-y-4">
          <div className="h-6 w-28 rounded-full bg-base-200" />
          <div className="h-9 w-3/4 rounded bg-base-200" />
          <div className="h-9 w-48 rounded bg-base-200" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[56px_1fr_280px] gap-8 lg:gap-10 items-start">
        <div className="flex lg:flex-col items-center gap-2.5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="size-8 rounded-full bg-base-200" />
          ))}
        </div>

        <div className="space-y-4">
          <div className="h-4 w-full rounded bg-base-200" />
          <div className="h-4 w-11/12 rounded bg-base-200" />
          <div className="h-4 w-4/5 rounded bg-base-200" />
          <div className="h-6 w-1/2 rounded bg-base-200 mt-6" />
          <div className="h-4 w-full rounded bg-base-200" />
          <div className="h-4 w-10/12 rounded bg-base-200" />
        </div>

        <aside className="space-y-7">
          <div className="space-y-3">
            <div className="h-4 w-36 rounded bg-base-200" />
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-7 w-20 rounded-lg bg-base-200" />
              ))}
            </div>
          </div>
          <div className="h-56 w-full rounded-2xl bg-base-200" />
        </aside>
      </div>
    </article>
  );
};

export default BlogDetailSkeleton;

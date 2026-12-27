const BlogListingSkeleton = () => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-10 items-start animate-pulse">
      <div className="space-y-10">
        {[1, 2, 3].map((item) => (
          <div key={item} className="space-y-3.5">
            <div className="aspect-16/9 sm:aspect-16/8 w-full rounded-2xl bg-base-200" />
            <div className="h-3 w-40 rounded bg-base-200" />
            <div className="h-6 w-3/4 rounded bg-base-200" />
            <div className="h-4 w-full rounded bg-base-200" />
            <div className="h-4 w-24 rounded bg-base-200" />
          </div>
        ))}
      </div>

      <aside className="space-y-7">
        <div className="space-y-3">
          <div className="h-4 w-20 rounded bg-base-200" />
          <div className="h-8 w-full rounded-lg bg-base-200" />
        </div>
        <div className="space-y-2">
          <div className="h-4 w-32 rounded bg-base-200" />
          {[1, 2, 3, 4].map((c) => (
            <div key={c} className="h-9 w-full rounded-lg bg-base-200" />
          ))}
        </div>
        <div className="h-56 w-full rounded-2xl bg-base-200" />
      </aside>
    </div>
  );
};

export default BlogListingSkeleton;

interface BlogArticleContentProps {
  html: string;
  tags?: string[];
}

const BlogArticleContent = ({ html, tags = [] }: BlogArticleContentProps) => {
  return (
    <div className="min-w-0 space-y-6">
      <div
        className="prose prose-base max-w-none text-base-content/85 leading-relaxed [&_h2]:text-xl [&_h2]:sm:text-2xl [&_h2]:font-bold [&_h2]:text-base-content [&_h2]:mt-8 [&_h2]:mb-3 [&_h2]:scroll-mt-24 [&_h3]:text-lg [&_h3]:sm:text-xl [&_h3]:font-semibold [&_h3]:text-base-content [&_h3]:mt-6 [&_h3]:mb-2 [&_h3]:scroll-mt-24 [&_p]:my-3.5 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-3 [&_ul]:space-y-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-3 [&_ol]:space-y-1.5 [&_blockquote]:rounded-xl [&_blockquote]:bg-brand-primary [&_blockquote]:text-white [&_blockquote]:px-5 [&_blockquote]:py-4 [&_blockquote]:my-6 [&_blockquote]:font-medium [&_a]:text-brand-primary [&_a]:font-medium [&_a]:underline [&_img]:rounded-2xl [&_img]:my-5 [&_img]:border [&_img]:border-base-200"
        dangerouslySetInnerHTML={{ __html: html }}
      />

      {tags.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-5 border-t border-base-200">
          <span className="text-xs font-semibold text-base-content/60 mr-1">
            Tags:
          </span>
          {tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-base-200 px-3 py-1 text-xs font-medium text-base-content/75"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export default BlogArticleContent;

import Link from "next/link";
import { LuFrame } from "react-icons/lu";

const BlogPromoCard = () => {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-brand-primary via-brand-primary to-brand-primary/85 p-6 text-white shadow-sm">
      <div className="absolute -right-6 -top-6 size-28 rounded-full bg-white/10" />
      <div className="absolute -bottom-8 -left-6 size-24 rounded-full bg-brand-secondary/20" />

      <div className="relative z-10 flex flex-col items-center text-center space-y-3 py-4">
        <div className="flex size-12 items-center justify-center rounded-full bg-white/15">
          <LuFrame className="size-6" />
        </div>
        <span className="text-[11px] font-semibold uppercase tracking-widest text-white/80">
          Framic Collection
        </span>
        <h4 className="text-lg font-bold leading-snug">
          Handcrafted Frames &amp; Curated Wall Art
        </h4>
        <p className="text-xs text-white/80 leading-relaxed">
          Elevate your living space with museum-grade prints and custom wooden
          frames.
        </p>
        <Link
          href="/frames"
          className="btn btn-sm rounded-full bg-brand-secondary text-white border-0 hover:bg-brand-secondary/90 px-6 mt-1"
        >
          Shop Frames
        </Link>
      </div>
    </div>
  );
};

export default BlogPromoCard;

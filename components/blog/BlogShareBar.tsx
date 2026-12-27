"use client";

import { LuCopy, LuFacebook, LuLinkedin } from "react-icons/lu";
import {
  FaFacebook,
  FaFacebookF,
  FaLinkedin,
  FaLinkedinIn,
  FaXTwitter,
} from "react-icons/fa6";
import { toast } from "sonner";

interface BlogShareBarProps {
  title: string;
  slug: string;
}

const BlogShareBar = ({ title, slug }: BlogShareBarProps) => {
  const getShareUrl = () => {
    if (typeof window !== "undefined") {
      return window.location.href;
    }
    return `/blog/${slug}`;
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(getShareUrl());
      toast.success("Article link copied!");
    } catch {
      toast.error("Failed to copy link");
    }
  };

  const openShare = (platform: "facebook" | "twitter" | "linkedin") => {
    const url = encodeURIComponent(getShareUrl());
    const text = encodeURIComponent(title);
    const targets = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      twitter: `https://twitter.com/intent/tweet?url=${url}&text=${text}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
    };
    window.open(
      targets[platform],
      "_blank",
      "noopener,noreferrer,width=600,height=500",
    );
  };

  const btnClass =
    "flex size-8 items-center justify-center rounded-full bg-brand-secondary/90 text-white hover:bg-brand-primary transition-colors cursor-pointer";

  return (
    <div className="flex lg:flex-col items-center gap-2.5 lg:sticky lg:top-28">
      <span className="text-[10px] font-bold uppercase tracking-widest text-base-content/55">
        Share
      </span>
      <button
        type="button"
        onClick={() => openShare("facebook")}
        aria-label="Share on Facebook"
        className={btnClass}
      >
        <FaFacebookF />
      </button>
      <button
        type="button"
        onClick={() => openShare("twitter")}
        aria-label="Share on X"
        className={btnClass}
      >
        <FaXTwitter />
      </button>
      <button
        type="button"
        onClick={() => openShare("linkedin")}
        aria-label="Share on LinkedIn"
        className={btnClass}
      >
        <FaLinkedinIn />
      </button>
      <button
        type="button"
        onClick={handleCopy}
        aria-label="Copy link"
        className={btnClass}
      >
        <LuCopy className="size-3.5" />
      </button>
    </div>
  );
};

export default BlogShareBar;

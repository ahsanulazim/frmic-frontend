import { Metadata } from "next";

export const SITE_NAME = "Framic";
export const SITE_TAGLINE = `${SITE_NAME} by Jonaki Digital Studio`;
export const SITE_DESCRIPTION =
  "Best photo frame and digital art seller in Bangladesh. We deliver our products all over Bangladesh.";
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://framic.studiojonaki.com"
).replace(/\/+$/, "");
export const DEFAULT_OG_IMAGE = "/brand/framic_og.jpg";

export const toAbsoluteUrl = (pathOrUrl: string): string => {
  if (!pathOrUrl) return SITE_URL;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const normalized = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${SITE_URL}${normalized}`;
};

export const serializeJsonLd = (data: unknown): string =>
  JSON.stringify(data).replace(/</g, "\\u003c");

export const NOINDEX_ROBOTS: Metadata["robots"] = {
  index: false,
  follow: false,
  nocache: true,
  googleBot: {
    index: false,
    follow: false,
    noimageindex: true,
  },
};

export const INDEX_ROBOTS: Metadata["robots"] = {
  index: true,
  follow: true,
  googleBot: {
    index: true,
    follow: true,
    "max-video-preview": -1,
    "max-image-preview": "large",
    "max-snippet": -1,
  },
};

import BestSellers from "@/components/home/BestSellers";
import FAQ from "@/components/home/FAQ";
import GamingPosters from "@/components/home/GamingPosters";
import Hero from "@/components/home/Hero";
import NewArrivals from "@/components/home/NewArrivals";
import OurCategories from "@/components/home/OurCategories";
import LovelyMarquee from "@/components/layout/LovelyMarquee";
import {
  DEFAULT_OG_IMAGE,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
  SITE_URL,
  serializeJsonLd,
  toAbsoluteUrl,
} from "@/lib/seo";
import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: SITE_TAGLINE,
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: SITE_TAGLINE,
    description: SITE_DESCRIPTION,
    url: "/",
    type: "website",
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1920,
        height: 1080,
        alt: `${SITE_NAME} — Framed Art & Wall Decor`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TAGLINE,
    description: SITE_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
};

const HOME_FAQS = [
  {
    question: "Can I upload my own photo for a custom frame?",
    answer:
      'Yes! You can upload your own photo for a custom frame. Click on the "Customize" or "Design Your Own" button on the product page to get started.',
  },
  {
    question: "Can I request a custom frame size?",
    answer:
      "Custom sizes may be available depending on the frame design and material. Contact us before placing your order to confirm availability.",
  },
  {
    question: "Can I add custom text, names, or dates?",
    answer:
      "Yes! You can add any custom text, names or dates to make it feel more personalized.",
  },
  {
    question: "Will the actual product look exactly like the website images?",
    answer:
      "A subtle color difference you may find with the website image but everything else is 100% exact!",
  },
  {
    question: "Do you deliver all over Bangladesh?",
    answer:
      "We deliver all over Bangladesh. You can order from anywhere.",
  },
  {
    question: "How long does delivery take?",
    answer:
      "Usually it takes 48 hours for Dhaka and 2-3 days for outside Dhaka.",
  },
  {
    question: "How much does shipping cost?",
    answer:
      "An 1kg parcel within Dhaka costs 75tk and outside Dhaka it costs 135tk. It may increase according to parcel weight. It will cost 20tk for each additional kg.",
  },
];

const homeJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["Organization", "Store"],
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: toAbsoluteUrl("/brand/logo.svg"),
      image: toAbsoluteUrl(DEFAULT_OG_IMAGE),
      telephone: "+8801711824678",
      email: "contact@studiojonaki.com",
      priceRange: "৳",
      address: {
        "@type": "PostalAddress",
        streetAddress: "14B Tinshed Colony, Mirpur-14",
        addressLocality: "Dhaka",
        postalCode: "1206",
        addressCountry: "BD",
      },
      areaServed: "Bangladesh",
      sameAs: ["https://www.facebook.com/jonakidigitalstudio"],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      publisher: { "@id": `${SITE_URL}/#organization` },
      potentialAction: {
        "@type": "SearchAction",
        target: `${SITE_URL}/frames?search={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "FAQPage",
      mainEntity: HOME_FAQS.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    },
  ],
};

const page = () => {
  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(homeJsonLd) }}
      />
      <section>
        <Hero />
      </section>
      <section className="bg-brand-primary py-5" data-theme="dark">
        <LovelyMarquee />
      </section>
      <section
        aria-labelledby="our-categories-heading"
        className="bg-base-300"
        data-theme="light"
      >
        <OurCategories />
      </section>
      <section className="bg-base-300" data-theme="light">
        <NewArrivals />
      </section>
      <section className="bg-base-300" data-theme="light">
        <BestSellers />
      </section>
      <section className="bg-base-300" data-theme="light">
        <div className="max-w-360 mx-auto p-5 relative">
          <div className="absolute space-y-2 top-1/2 -translate-y-1/2 left-10 md:left-15 bg-white/70 p-5 rounded-box backdrop-blur-lg max-sm:hidden">
            <h2 className="font-bold text-brand-primary text-xl lg:text-4xl">
              GAMING POSTERS
            </h2>
            <p className="max-lg:text-sm">That Change your room's vibe!</p>
            <button className="btn btn-brand-secondary">Shop Now</button>
          </div>
          <Image
            src="/product/ad.jpg"
            alt="ad"
            width={1344}
            height={378}
            className="rounded-box w-full"
          />
        </div>
      </section>
      <section className="bg-base-300" data-theme="light">
        <GamingPosters />
      </section>
      <section className="bg-base-300" data-theme="light">
        <FAQ />
      </section>
    </main>
  );
};

export default page;

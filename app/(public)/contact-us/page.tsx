import ContactForm from "@/components/contact/ContactForm";
import {
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  SITE_URL,
  serializeJsonLd,
  toAbsoluteUrl,
} from "@/lib/seo";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FaEnvelope, FaLocationDot, FaPhone } from "react-icons/fa6";
import { HiSparkles } from "react-icons/hi2";

const CONTACT_DESCRIPTION =
  "Get in touch with Framic by Jonaki Digital Studio for custom framing inquiries, bulk orders, or customer support.";

export const metadata: Metadata = {
  title: "Contact Us",
  description: CONTACT_DESCRIPTION,
  alternates: {
    canonical: "/contact-us",
  },
  openGraph: {
    title: `Contact Us | ${SITE_NAME}`,
    description: CONTACT_DESCRIPTION,
    url: "/contact-us",
    type: "website",
    images: [{ url: DEFAULT_OG_IMAGE }],
  },
  twitter: {
    card: "summary_large_image",
    title: `Contact Us | ${SITE_NAME}`,
    description: CONTACT_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
};

const contactJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ContactPage",
      "@id": `${SITE_URL}/contact-us`,
      url: `${SITE_URL}/contact-us`,
      name: `Contact Us | ${SITE_NAME}`,
      description: CONTACT_DESCRIPTION,
      mainEntity: {
        "@type": ["Organization", "Store"],
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: SITE_URL,
        logo: toAbsoluteUrl("/brand/logo.svg"),
        telephone: "+8801711824678",
        email: "contact@studiojonaki.com",
        address: {
          "@type": "PostalAddress",
          streetAddress: "14B Tinshed Colony, Mirpur-14",
          addressLocality: "Dhaka",
          postalCode: "1206",
          addressCountry: "BD",
        },
        areaServed: "Bangladesh",
      },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        {
          "@type": "ListItem",
          position: 2,
          name: "Contact Us",
          item: `${SITE_URL}/contact-us`,
        },
      ],
    },
  ],
};

const CONTACT_CARDS = [
  {
    title: "Address",
    value: "14B Tinshed Colony, Mirpur-14, Dhaka-1206",
    href: "https://maps.app.goo.gl/MzJPAE1XGsKMug7D8",
    external: true,
    icon: FaLocationDot,
  },
  {
    title: "Phone",
    value: "+8801711824678",
    href: "tel:+8801711824678",
    external: false,
    icon: FaPhone,
  },
  {
    title: "Email",
    value: "contact@studiojonaki.com",
    href: "mailto:contact@studiojonaki.com",
    external: false,
    icon: FaEnvelope,
  },
];

const ContactUsPage = () => {
  return (
    <div data-theme="light">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(contactJsonLd) }}
      />
      {/* Page Header (matching Blog & public pages) */}
      <section className="bg-[#faf7f5] border-b border-base-200">
        <div className="max-w-360 mx-auto px-5 pt-28 pb-10 text-center space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Contact Us</h1>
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
            <span className="text-base-content font-medium">Contact Us</span>
          </nav>
        </div>
      </section>

      {/* Main Content: Form + Studio Image + Info Cards */}
      <section className="max-w-360 mx-auto px-5 py-12 sm:py-16 space-y-14 sm:space-y-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-7">
            <ContactForm />
          </div>

          <div className="lg:col-span-5 flex">
            <div className="relative w-full min-h-85 sm:min-h-115 rounded-2xl overflow-hidden shadow-sm border border-base-200">
              <Image
                src="/images/frame-maker.jpg"
                alt="Craftsperson inspecting a handcrafted wooden frame at Framic studio"
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
                priority
              />
              {/* Brand sparkle accent echoing reference layout */}
              <div
                aria-hidden="true"
                className="absolute bottom-4 right-4 text-brand-secondary drop-shadow-md pointer-events-none"
              >
                <HiSparkles className="size-11 sm:size-13" />
              </div>
            </div>
          </div>
        </div>

        {/* Contact Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {CONTACT_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <a
                key={card.title}
                href={card.href}
                target={card.external ? "_blank" : undefined}
                rel={card.external ? "noopener noreferrer" : undefined}
                className="group rounded-2xl bg-[#faf7f5] border border-base-200/80 px-6 py-8 text-center flex flex-col items-center gap-4 transition-all hover:border-brand-secondary hover:shadow-sm"
              >
                <span className="size-14 rounded-full bg-brand-primary text-brand-secondary flex items-center justify-center transition-transform group-hover:scale-105">
                  <Icon className="size-6" />
                </span>
                <div className="space-y-1.5">
                  <h2 className="text-lg font-bold text-base-content">
                    {card.title}
                  </h2>
                  <p className="text-sm text-base-content/70 leading-relaxed max-w-60 mx-auto wrap-break-word">
                    {card.value}
                  </p>
                </div>
              </a>
            );
          })}
        </div>
      </section>

      {/* Full-Width Google Maps Embed */}
      <section
        aria-label="Studio Location Map"
        className="w-full h-95 sm:h-110 border-t border-base-200 bg-base-200"
      >
        <iframe
          title="Framic Studio By Jonaki Studio - 14B Tinshed Colony, Mirpur-14, Dhaka-1206"
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3650.503393708553!2d90.38577047589794!3d23.80069218684275!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3755c7b730c0bf11%3A0x69941fa6a44f391c!2sJonaki%20Digital%20Studio!5e0!3m2!1sen!2sbd!4v1798375891307!5m2!1sen!2sbd"
          className="w-full h-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </section>
    </div>
  );
};

export default ContactUsPage;

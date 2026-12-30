import type { Metadata } from "next";
import { Hind_Siliguri, Inter_Tight, Manrope } from "next/font/google";
import "./globals.css";
import { DrawerProvider } from "@/context/DrawerProvider";
import { Toaster } from "sonner";
import { AuthProvider } from "@/context/AuthProvider";
import { SocketProvider } from "@/context/SocketProvider";
import { CartProvider } from "@/context/CartProvider";
import {
  DEFAULT_OG_IMAGE,
  INDEX_ROBOTS,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
  SITE_URL,
} from "@/lib/seo";
import QueryProvider from "@/query/QueryProvider";

const interTight = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-inter-tight",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
});

const hindsiliguri = Hind_Siliguri({
  variable: "--font-hind-siliguri",
  subsets: ["bengali"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TAGLINE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  icons: {
    icon: "/brand/favicon.svg",
  },
  applicationName: SITE_NAME,
  creator: SITE_NAME,
  publisher: SITE_NAME,
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_US",
    title: SITE_TAGLINE,
    description: SITE_DESCRIPTION,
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
  robots: INDEX_ROBOTS,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${interTight.variable} ${manrope.variable} ${hindsiliguri.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body
        className="min-h-full flex flex-col font-manrope"
        data-themme="light"
      >
        <QueryProvider>
          <AuthProvider>
            <SocketProvider>
              <CartProvider>
                <DrawerProvider>
                  <Toaster position="top-center" richColors />
                  {children}
                </DrawerProvider>
              </CartProvider>
            </SocketProvider>
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}

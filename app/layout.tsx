import type { Metadata } from "next";
import { Hind_Siliguri, Inter_Tight, Manrope } from "next/font/google";
import "./globals.css";
import { DrawerProvider } from "@/context/DrawerProvider";
import { Toaster } from "sonner";
import { AuthProvider } from "@/context/AuthProvider";
import { CartProvider } from "@/context/CartProvider";
import { INDEX_ROBOTS, SITE_NAME } from "@/lib/seo";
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
  title: {
    default: `${SITE_NAME} by Jonaki Digital Studio`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Best photo frame and digital art seller in Bangladesh. We deliver our products all over Bangladesh",
  icons: {
    icon: "/brand/favicon.svg",
  },
  applicationName: SITE_NAME,
  creator: SITE_NAME,
  publisher: SITE_NAME,
  robots: INDEX_ROBOTS,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${interTight.variable} ${manrope.variable} ${hindsiliguri.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col font-manrope">
        <QueryProvider>
          <AuthProvider>
            <CartProvider>
              <DrawerProvider>
                <Toaster position="top-center" richColors />
                {children}
              </DrawerProvider>
            </CartProvider>
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}

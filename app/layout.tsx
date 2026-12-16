import type { Metadata } from "next";
import { Hind_Siliguri, Inter_Tight, Manrope } from "next/font/google";
import "./globals.css";
import { DrawerProvider } from "@/context/DrawerProvider";
import { Toaster } from "sonner";
import { AuthProvider } from "@/context/AuthProvider";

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
  title: "Frmic by Jonaki Digital Studio",
  description:
    "Best photo frame and digital art seller in Bangladesh. We deliver our products all over Bangladesh",
  icons: {
    icon: "/brand/favicon.svg",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${interTight.variable} ${manrope.variable} ${hindsiliguri.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-manrope">
        <AuthProvider>
          <DrawerProvider>
            <Toaster position="top-center" richColors />
            {children}
          </DrawerProvider>
        </AuthProvider>
      </body>
    </html>
  );
}

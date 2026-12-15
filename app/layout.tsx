import type { Metadata } from "next";
import { Inter_Tight, Manrope } from "next/font/google";
import "./globals.css";
import { DrawerProvider } from "@/context/DrawerProvider";

const interTight = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-inter-tight",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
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
      className={`${interTight.variable} ${manrope.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-manrope">
        <DrawerProvider>{children}</DrawerProvider>
      </body>
    </html>
  );
}

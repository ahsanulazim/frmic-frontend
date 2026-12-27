"use client";
import { useTheme } from "@/context/ThemeProvider";
import Image from "next/image";
import Link from "next/link";

const DashBrand = () => {
  const { isDark } = useTheme();

  return (
    <Link
      href="/dashboard"
      title="Dashboard"
      className="flex gap-2 items-center is-drawer-close:justify-center px-4 h-16 border-b border-base-100 w-full"
    >
      <Image
        src={isDark ? "/brand/logo-light.svg" : "/brand/logo.svg"}
        alt="Framic Logo"
        width={35}
        height={35}
      />
      <div className="is-drawer-close:hidden leading-tight">
        <p className="font-bold text-sm">Framic</p>
        <p className="text-[10px] opacity-60">by Jonaki Digital Studio</p>
      </div>
    </Link>
  );
};

export default DashBrand;

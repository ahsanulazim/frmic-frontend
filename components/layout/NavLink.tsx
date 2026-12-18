"use client";

import Link, { type LinkProps } from "next/link";
import { usePathname } from "next/navigation";

interface NavLinkProps extends LinkProps {
  children: React.ReactNode;
  className?: string | ((state: { isActive: boolean }) => string);
  activeClassName?: string;
  exact?: boolean;
}

export default function NavLink({
  href,
  children,
  className = "",
  activeClassName = "text-primary font-semibold",
  exact = false,
  ...props
}: NavLinkProps) {
  const pathname = usePathname();

  const targetPath =
    typeof href === "string" ? href.split(/[?#]/)[0] : (href.pathname ?? "/");

  const isActive = exact
    ? pathname === targetPath
    : targetPath === "/"
      ? pathname === "/"
      : pathname === targetPath || pathname.startsWith(`${targetPath}/`);

  const resolvedClassName =
    typeof className === "function" ? className({ isActive }) : className;

  return (
    <Link
      href={href}
      {...props}
      aria-current={isActive ? "page" : undefined}
      className={`${resolvedClassName ?? ""} ${
        isActive ? activeClassName : ""
      }`}
    >
      {children}
    </Link>
  );
}

"use client";

import { getAllCategories } from "@/api/categories";
import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LuChevronLeft, LuChevronRight, LuImage } from "react-icons/lu";

const OurCategories = () => {
  const trackRef = useRef<HTMLDivElement>(null);
  const prevBtnRef = useRef<HTMLButtonElement>(null);
  const nextBtnRef = useRef<HTMLButtonElement>(null);

  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ["categories", "active"],
    queryFn: () => getAllCategories({ activeOnly: true, includeCounts: false }),
  });

  const sortedCategories = useMemo(
    () => [...categories].sort((a, b) => a.sortOrder - b.sortOrder),
    [categories],
  );

  const updateScrollButtons = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;

    const prev = el.scrollLeft > 2;
    const next = el.scrollLeft + el.clientWidth < el.scrollWidth - 2;

    if (!prev && document.activeElement === prevBtnRef.current && next) {
      nextBtnRef.current?.focus();
    } else if (!next && document.activeElement === nextBtnRef.current && prev) {
      prevBtnRef.current?.focus();
    }

    setCanScrollPrev(prev);
    setCanScrollNext(next);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        updateScrollButtons();
      });
    };

    updateScrollButtons();
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", updateScrollButtons);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", updateScrollButtons);
    };
  }, [updateScrollButtons, sortedCategories.length, isLoading]);

  const scrollByStep = (direction: "prev" | "next") => {
    const el = trackRef.current;
    if (!el) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const distance = Math.max(el.clientWidth * 0.75, 240);

    el.scrollBy({
      left: direction === "next" ? distance : -distance,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  if (!isLoading && sortedCategories.length === 0) {
    return null;
  }

  const maskImage =
    canScrollPrev && canScrollNext
      ? "linear-gradient(to right, transparent, black 48px, black calc(100% - 48px), transparent)"
      : canScrollNext
        ? "linear-gradient(to right, black, black calc(100% - 48px), transparent)"
        : canScrollPrev
          ? "linear-gradient(to right, transparent, black 48px, black)"
          : "none";

  return (
    <div className="max-w-360 mx-auto px-5 py-10 sm:py-14">
      <div className="text-center">
        <p className="text-[10px] sm:text-sm opacity-70 text-balance">
          Our Categories
        </p>
        <h2
          id="our-categories-heading"
          className="text-xl sm:text-3xl font-bold mt-1"
        >
          Shop By <span className="text-brand-primary">Category</span>
        </h2>
      </div>

      <div className="relative mt-8 sm:mt-10">
        {!isLoading && (
          <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-6 z-10 flex items-center justify-between">
            <button
              ref={prevBtnRef}
              type="button"
              onClick={() => scrollByStep("prev")}
              aria-label="Previous categories"
              aria-hidden={!canScrollPrev}
              tabIndex={canScrollPrev ? 0 : -1}
              className={`btn btn-circle btn-sm sm:btn-md bg-base-100/90 hover:bg-base-100 border-base-300 shadow-md touch-manipulation transition-opacity duration-200 ${
                canScrollPrev
                  ? "pointer-events-auto opacity-100"
                  : "pointer-events-none opacity-0 invisible"
              }`}
            >
              <LuChevronLeft className="size-5" aria-hidden="true" />
            </button>

            <button
              ref={nextBtnRef}
              type="button"
              onClick={() => scrollByStep("next")}
              aria-label="Next categories"
              aria-hidden={!canScrollNext}
              tabIndex={canScrollNext ? 0 : -1}
              className={`btn btn-circle btn-sm sm:btn-md bg-base-100/90 hover:bg-base-100 border-base-300 shadow-md touch-manipulation transition-opacity duration-200 ${
                canScrollNext
                  ? "pointer-events-auto opacity-100"
                  : "pointer-events-none opacity-0 invisible"
              }`}
            >
              <LuChevronRight className="size-5" aria-hidden="true" />
            </button>
          </div>
        )}

        <div
          ref={trackRef}
          style={{ maskImage, WebkitMaskImage: maskImage }}
          className="flex gap-5 sm:gap-7 lg:gap-8 overflow-x-auto snap-x snap-mandatory overscroll-x-contain touch-pan-x scrollbar-none [&::-webkit-scrollbar]:hidden"
        >
          {isLoading
            ? Array.from({ length: 7 }).map((_, index) => (
                <div
                  key={index}
                  className="flex flex-col items-center shrink-0 w-36 sm:w-44 md:w-48 lg:w-56 snap-start"
                >
                  <div className="skeleton w-full aspect-square rounded-full" />
                  <div className="skeleton h-4 w-24 mt-3 sm:mt-4 rounded" />
                </div>
              ))
            : sortedCategories.map((category) => (
                <Link
                  key={category._id}
                  href={`/shop/${category.slug}`}
                  className="group flex flex-col items-center shrink-0 w-36 sm:w-44 md:w-48 lg:w-56 snap-start rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-primary"
                >
                  <div className="w-full aspect-square rounded-full overflow-hidden bg-base-200 flex items-center justify-center">
                    {category.image?.url ? (
                      <Image
                        src={category.image.url}
                        alt={category.name}
                        width={400}
                        height={400}
                        unoptimized
                        className="size-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                      />
                    ) : (
                      <LuImage
                        className="size-10 text-base-content/30"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <span className="mt-3 sm:mt-4 text-center text-sm sm:text-base font-medium text-base-content group-hover:text-brand-primary transition-colors text-balance">
                    {category.name}
                  </span>
                </Link>
              ))}
        </div>
      </div>
    </div>
  );
};

export default OurCategories;

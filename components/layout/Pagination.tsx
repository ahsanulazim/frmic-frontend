"use client";

import { PaginationProps, PaginationSize } from "@/types/types";
import Link from "next/link";
import {
  LuChevronLeft,
  LuChevronRight,
  LuChevronsLeft,
  LuChevronsRight,
  LuEllipsis,
} from "react-icons/lu";

type PageItem = number | "ellipsis";

const SIZE_CLASSES: Record<PaginationSize, string> = {
  xs: "btn-xs",
  sm: "btn-sm",
  md: "btn-md",
  lg: "btn-lg",
};

function createRange(start: number, end: number): number[] {
  const length = end - start + 1;
  return Array.from({ length }, (_, idx) => start + idx);
}

/**
 * Computes a fixed-length page sequence with ellipsis markers so the
 * pagination bar does not shift width as the active page changes.
 */
function getPaginationRange(
  currentPage: number,
  totalPages: number,
  siblingCount: number,
): PageItem[] {
  if (totalPages <= 0) return [];

  const totalPageSlots = siblingCount * 2 + 5;
  if (totalPages <= totalPageSlots) {
    return createRange(1, totalPages);
  }

  const leftSibling = Math.max(currentPage - siblingCount, 1);
  const rightSibling = Math.min(currentPage + siblingCount, totalPages);

  const showLeftEllipsis = leftSibling > 2;
  const showRightEllipsis = rightSibling < totalPages - 1;

  if (!showLeftEllipsis && showRightEllipsis) {
    const leftCount = 3 + 1 * siblingCount;
    return [...createRange(1, leftCount), "ellipsis", totalPages];
  }

  if (showLeftEllipsis && !showRightEllipsis) {
    const rightCount = 3 + 1 * siblingCount;
    return [
      1,
      "ellipsis",
      ...createRange(totalPages - rightCount + 1, totalPages),
    ];
  }

  return [
    1,
    "ellipsis",
    ...createRange(leftSibling, rightSibling),
    "ellipsis",
    totalPages,
  ];
}

const Pagination = ({
  currentPage,
  totalPages,
  onPageChange,
  getPageHref,
  siblingCount = 1,
  showFirstLast = false,
  hideOnSinglePage = true,
  size = "sm",
  className = "",
  activeClassName = "btn-brand-primary",
  disabled = false,
  ariaLabel = "Pagination",
}: PaginationProps) => {
  if (totalPages <= 0 || (hideOnSinglePage && totalPages <= 1)) {
    return null;
  }

  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
  const pages = getPaginationRange(
    safeCurrentPage,
    totalPages,
    Math.max(0, siblingCount),
  );
  const sizeClass = SIZE_CLASSES[size];

  const handleSelect = (page: number) => {
    if (disabled || page === safeCurrentPage || page < 1 || page > totalPages) {
      return;
    }
    onPageChange?.(page);
  };

  const renderControl = (
    targetPage: number,
    content: React.ReactNode,
    options: {
      isDisabled: boolean;
      isActive?: boolean;
      label: string;
      key: string;
    },
  ) => {
    const btnClasses = [
      "join-item btn",
      sizeClass,
      options.isActive ? activeClassName : "",
    ]
      .filter(Boolean)
      .join(" ");

    if (getPageHref && !options.isDisabled) {
      return (
        <Link
          key={options.key}
          href={getPageHref(targetPage)}
          onClick={() => handleSelect(targetPage)}
          aria-label={options.label}
          aria-current={options.isActive ? "page" : undefined}
          className={btnClasses}
        >
          {content}
        </Link>
      );
    }

    return (
      <button
        key={options.key}
        type="button"
        disabled={options.isDisabled}
        onClick={() => handleSelect(targetPage)}
        aria-label={options.label}
        aria-current={options.isActive ? "page" : undefined}
        className={btnClasses}
      >
        {content}
      </button>
    );
  };

  const isFirstPage = disabled || safeCurrentPage <= 1;
  const isLastPage = disabled || safeCurrentPage >= totalPages;

  return (
    <nav aria-label={ariaLabel} className={className}>
      <div className="join max-[400px]:flex-wrap">
        {showFirstLast &&
          renderControl(1, <LuChevronsLeft />, {
            isDisabled: isFirstPage,
            label: "First page",
            key: "first",
          })}

        {renderControl(safeCurrentPage - 1, <LuChevronLeft />, {
          isDisabled: isFirstPage,
          label: "Previous page",
          key: "prev",
        })}

        {pages.map((item, index) => {
          if (item === "ellipsis") {
            return (
              <span
                key={`ellipsis-${index}`}
                aria-hidden="true"
                className={`join-item btn ${sizeClass} btn-disabled pointer-events-none select-none`}
              >
                <LuEllipsis />
              </span>
            );
          }

          const isActive = item === safeCurrentPage;
          return renderControl(item, item, {
            isDisabled: disabled,
            isActive,
            label: `Page ${item}`,
            key: `page-${item}`,
          });
        })}

        {renderControl(safeCurrentPage + 1, <LuChevronRight />, {
          isDisabled: isLastPage,
          label: "Next page",
          key: "next",
        })}

        {showFirstLast &&
          renderControl(totalPages, <LuChevronsRight />, {
            isDisabled: isLastPage,
            label: "Last page",
            key: "last",
          })}
      </div>
    </nav>
  );
};

export default Pagination;

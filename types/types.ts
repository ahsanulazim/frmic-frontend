// Pagination Types

export type PaginationSize = "xs" | "sm" | "md" | "lg";

export interface PaginationProps {
  /** Current 1-indexed active page. */
  currentPage: number;
  /** Total number of available pages. */
  totalPages: number;
  /** Callback fired when a user selects a new page. */
  onPageChange?: (page: number) => void;
  /** Optional URL builder for Link-based pagination (e.g. query-param routing). */
  getPageHref?: (page: number) => string;
  /** Number of sibling pages shown on each side of the current page. */
  siblingCount?: number;
  /** Show Jump to First / Last page buttons. */
  showFirstLast?: boolean;
  /** Hide pagination when totalPages <= 1. */
  hideOnSinglePage?: boolean;
  /** DaisyUI button size. */
  size?: PaginationSize;
  /** Additional classes for the outer <nav> container. */
  className?: string;
  /** Class(es) applied to the active page button. */
  activeClassName?: string;
  /** Disable all pagination controls. */
  disabled?: boolean;
  /** Accessible label for the navigation landmark. */
  ariaLabel?: string;
}

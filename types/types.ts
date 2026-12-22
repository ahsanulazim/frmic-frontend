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

// Order Confirmation Types

/**
 * Represents a single line item inside a confirmed order,
 * returned by POST /api/orders and rendered on the order-confirmed page.
 */
export interface ConfirmedOrderItem {
  /** MongoDB ObjectId of the ordered product. */
  productId: string;
  /** Optional variant identifier if the product has variants. */
  variantId?: string;
  /** Display title of the product at the time of purchase. */
  title: string;
  /** Product or variant SKU code. */
  sku?: string;
  /** Thumbnail image URL for the product or variant. */
  image?: string;
  /** Selected variant attributes (e.g., Size, Color, Frame). */
  variantOptions?: Record<string, string>;
  /** Number of units ordered. */
  quantity: number;
  /** Price per single unit in BDT. */
  unitPrice: number;
  /** Total price for this line item (unitPrice * quantity). */
  lineTotal: number;
}

/**
 * Represents a confirmed order payload returned after checkout
 * and stored temporarily in sessionStorage for the order-confirmed page.
 */
export interface ConfirmedOrder {
  /** MongoDB document ID of the created order. */
  _id?: string;
  /** Human-readable unique order reference number. */
  orderNumber: string;
  /** Payment method identifier (e.g., "cash_on_delivery"). */
  paymentMethod: string;
  /** Current payment status (e.g., "unpaid", "paid", "refunded"). */
  paymentStatus?: string;
  /** Current fulfillment status (e.g., "pending", "confirmed", "delivered"). */
  orderStatus?: string;
  /** List of items included in the order. */
  items: ConfirmedOrderItem[];
  /** Total count of units across all items. */
  totalItems: number;
  /** Sum of all item line totals before fees and discounts. */
  subtotal: number;
  /** Delivery/shipping charge in BDT. */
  shippingFee: number;
  /** Applicable tax amount in BDT. */
  taxes: number;
  /** Discount amount applied via coupon in BDT. */
  couponDiscount: number;
  /** Final payable total in BDT. */
  total: number;
  /** ISO timestamp when the order was created. */
  createdAt?: string;
}


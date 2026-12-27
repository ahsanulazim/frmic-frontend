export const META_PIXEL_ID =
  process.env.NEXT_PUBLIC_META_PIXEL_ID || "1192526463424824";

export type MetaEventName =
  | "PageView"
  | "ViewContent"
  | "AddToCart"
  | "InitiateCheckout"
  | "Purchase"
  | "Lead"
  | "Contact"
  | "Search"
  | "CompleteRegistration";

export interface MetaContentItem {
  id: string;
  quantity: number;
  item_price?: number;
}

export interface MetaCustomData {
  currency?: string;
  value?: number;
  content_name?: string;
  content_category?: string;
  content_type?: "product" | "product_group";
  content_ids?: string[];
  contents?: MetaContentItem[];
  num_items?: number;
  order_id?: string;
  search_string?: string;
}

export interface MetaTrackingContext {
  eventId: string;
  fbp?: string;
  fbc?: string;
  eventSourceUrl?: string;
}

declare global {
  interface Window {
    fbq?: ((...args: unknown[]) => void) & {
      callMethod?: (...args: unknown[]) => void;
      queue?: unknown[];
      loaded?: boolean;
      version?: string;
      push?: (...args: unknown[]) => void;
    };
    _fbq?: unknown;
  }
}

export const generateMetaEventId = (prefix = "evt"): string => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
};

const getCookie = (name: string): string | undefined => {
  if (typeof document === "undefined") return undefined;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : undefined;
};

export const getMetaTrackingContext = (
  eventId?: string,
): MetaTrackingContext => {
  const id = eventId || generateMetaEventId();
  if (typeof window === "undefined") {
    return { eventId: id };
  }

  return {
    eventId: id,
    fbp: getCookie("_fbp"),
    fbc: getCookie("_fbc"),
    eventSourceUrl: window.location.href,
  };
};

export interface TrackMetaEventOptions {
  eventId?: string;
  /** Set false when the backend endpoint (e.g. /api/orders or /api/contact) already sends the CAPI event. */
  sendCapi?: boolean;
  userData?: {
    email?: string;
    phone?: string;
    fullName?: string;
    externalId?: string;
  };
}

export const trackMetaEvent = (
  eventName: MetaEventName,
  customData?: MetaCustomData,
  options?: TrackMetaEventOptions,
): string => {
  const context = getMetaTrackingContext(
    options?.eventId || generateMetaEventId(eventName.toLowerCase()),
  );

  if (typeof window !== "undefined" && typeof window.fbq === "function") {
    if (customData && Object.keys(customData).length > 0) {
      window.fbq("track", eventName, customData, {
        eventID: context.eventId,
      });
    } else {
      window.fbq("track", eventName, {}, { eventID: context.eventId });
    }
  }

  const shouldSendCapi = options?.sendCapi !== false;
  if (shouldSendCapi && typeof window !== "undefined") {
    void fetch("/api/meta/events", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      keepalive: true,
      body: JSON.stringify({
        eventName,
        eventId: context.eventId,
        eventSourceUrl: context.eventSourceUrl,
        fbp: context.fbp,
        fbc: context.fbc,
        customData,
        userData: options?.userData,
      }),
    }).catch(() => {
      // Never block UI on analytics failures
    });
  }

  return context.eventId;
};

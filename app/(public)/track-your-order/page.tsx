import { Suspense } from "react";
import type { Metadata } from "next";
import TrackOrderClient from "@/components/orders/TrackOrderClient";

export const metadata: Metadata = {
  title: "Track Your Order | Framic",
  description:
    "Track your Framic order status in real time using your Order ID and email address or phone number.",
};

const TrackYourOrderPage = () => {
  return (
    <Suspense
      fallback={
        <div className="min-h-[75vh] flex items-center justify-center">
          <span className="loading loading-spinner loading-md text-brand-primary" />
        </div>
      }
    >
      <TrackOrderClient />
    </Suspense>
  );
};

export default TrackYourOrderPage;

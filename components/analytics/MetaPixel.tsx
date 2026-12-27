"use client";

import { usePathname, useSearchParams } from "next/navigation";
import Script from "next/script";
import { Suspense, useEffect, useRef, useState } from "react";
import { META_PIXEL_ID, trackMetaEvent } from "@/lib/metaPixel";

const MetaPixelRouteTracker = ({ isPixelReady }: { isPixelReady: boolean }) => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastTrackedUrlRef = useRef<string | null>(null);

  const search = searchParams?.toString();
  const currentUrl = search ? `${pathname}?${search}` : pathname;

  useEffect(() => {
    if (!isPixelReady || !currentUrl) return;
    if (lastTrackedUrlRef.current === currentUrl) return;

    lastTrackedUrlRef.current = currentUrl;
    trackMetaEvent("PageView");
  }, [isPixelReady, currentUrl]);

  return null;
};

const MetaPixel = () => {
  const [isPixelReady, setIsPixelReady] = useState(false);

  if (!META_PIXEL_ID) return null;

  return (
    <>
      <Script
        id="meta-pixel-script"
        strategy="afterInteractive"
        onReady={() => setIsPixelReady(true)}
      >
        {`
          !function(f,b,e,v,n,t,s)
          {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
          n.callMethod.apply(n,arguments):n.queue.push(arguments)};
          if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
          n.queue=[];t=b.createElement(e);t.async=!0;
          t.src=v;s=b.getElementsByTagName(e)[0];
          s.parentNode.insertBefore(t,s)}(window, document,'script',
          'https://connect.facebook.net/en_US/fbevents.js');
          fbq('init', '${META_PIXEL_ID}');
        `}
      </Script>
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          height="1"
          width="1"
          style={{ display: "none" }}
          src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
          alt=""
        />
      </noscript>
      <Suspense fallback={null}>
        <MetaPixelRouteTracker isPixelReady={isPixelReady} />
      </Suspense>
    </>
  );
};

export default MetaPixel;

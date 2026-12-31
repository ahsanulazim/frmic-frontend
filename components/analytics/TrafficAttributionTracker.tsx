"use client";

import { useEffect } from "react";
import { api } from "@/axios/axios";
import { captureTrafficAttribution } from "@/lib/traffic-attribution";

const SESSION_FLAG = "frmic_visit_tracked";

const TrafficAttributionTracker = () => {
  useEffect(() => {
    const attribution = captureTrafficAttribution();

    try {
      if (window.sessionStorage.getItem(SESSION_FLAG)) {
        return;
      }
      window.sessionStorage.setItem(SESSION_FLAG, "1");
    } catch {
      // Ignore sessionStorage restrictions
    }

    void api
      .post("/api/dashboard/track-visit", { source: attribution.source })
      .catch(() => {
        // Non-blocking analytics call
      });
  }, []);

  return null;
};

export default TrafficAttributionTracker;

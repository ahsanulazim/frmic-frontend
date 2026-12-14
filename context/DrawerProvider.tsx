"use client";

import { createContext, RefObject, useContext, useRef } from "react";

type DrawerContextType = {
  drawerRef: RefObject<HTMLInputElement | null>;
};

const DrawerContext = createContext<DrawerContextType | null>(null);

export function DrawerProvider({ children }: { children: React.ReactNode }) {
  const drawerRef = useRef<HTMLInputElement>(null);

  const data = {
    drawerRef,
  };

  return <DrawerContext value={data}>{children}</DrawerContext>;
}

export function useDrawer() {
  const context = useContext(DrawerContext);

  if (!context) {
    throw new Error("useDrawer must be used within DrawerProvider");
  }

  return context;
}

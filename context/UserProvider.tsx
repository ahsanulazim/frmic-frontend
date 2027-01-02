"use client";

import { api } from "@/axios/axios";
import { useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  Dispatch,
  SetStateAction,
  useCallback,
  useContext,
  useState,
} from "react";

import type { UserRole } from "@/lib/auth-role";
export type { UserRole };

export type UserData = {
  _id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  phone?: string;
  avatar?: string;
  avatarPublicId?: string;
  role: UserRole;
  createdAt?: string;
  updatedAt?: string;
};

type UserContextType = {
  user: UserData;
  setUser: Dispatch<SetStateAction<UserData>>;
  refreshUser: () => Promise<UserData | null>;
};

const UserContext = createContext<UserContextType | null>(null);

export function UserProvider({
  initialUser,
  children,
}: {
  initialUser: UserData;
  children: React.ReactNode;
}) {
  const [user, setUserState] = useState<UserData>(initialUser);
  const queryClient = useQueryClient();

  const syncQueryCache = useCallback(
    (nextUser: UserData) => {
      queryClient.setQueriesData<UserData>(
        { queryKey: ["currentUser"] },
        nextUser,
      );
    },
    [queryClient],
  );

  const setUser: Dispatch<SetStateAction<UserData>> = useCallback(
    (value) => {
      setUserState((prev) => {
        const next = typeof value === "function" ? value(prev) : value;
        syncQueryCache(next);
        return next;
      });
    },
    [syncQueryCache],
  );

  const refreshUser = useCallback(async () => {
    try {
      const { data } = await api.get<{ user: UserData }>("/api/users/me");
      setUserState(data.user);
      syncQueryCache(data.user);
      return data.user;
    } catch {
      return null;
    }
  }, [syncQueryCache]);

  return (
    <UserContext value={{ user, setUser, refreshUser }}>{children}</UserContext>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used within UserProvider");
  }

  return context;
}

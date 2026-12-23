"use client";

import { api } from "@/axios/axios";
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
  const [user, setUser] = useState<UserData>(initialUser);

  const refreshUser = useCallback(async () => {
    try {
      const { data } = await api.get<{ user: UserData }>("/api/users/me");
      setUser(data.user);
      return data.user;
    } catch {
      return null;
    }
  }, []);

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

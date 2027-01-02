import { api } from "@/axios/axios";
import type { User } from "firebase/auth";

export async function createServerSession(
  user: User,
  forceRefresh = false,
): Promise<void> {
  const idToken = await user.getIdToken(forceRefresh);
  await api.post("/api/auth/session", { idToken });
}

export async function clearServerSession(): Promise<void> {
  await api.delete("/api/auth/session");
}

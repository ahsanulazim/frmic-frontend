import { api } from "@/axios/axios";
import type { User } from "firebase/auth";

export async function createServerSession(user: User): Promise<void> {
  const idToken = await user.getIdToken();
  await api.post("/api/auth/session", { idToken });
}

export async function clearServerSession(): Promise<void> {
  await api.delete("/api/auth/session");
}

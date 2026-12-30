import { io } from "socket.io-client";
import type { AppClientSocket } from "@/types/socket";

const SOCKET_URL =
  process.env.NEXT_PUBLIC_SOCKET_URL ||
  process.env.NEXT_PUBLIC_SERVER_URL ||
  "http://localhost:5000";

let socketInstance: AppClientSocket | null = null;

/**
 * Returns a lazy singleton Socket.IO client instance.
 * Connection is managed manually (autoConnect: false) via SocketProvider.
 */
export const getSocket = (): AppClientSocket => {
  if (!socketInstance) {
    socketInstance = io(SOCKET_URL, {
      autoConnect: false,
      withCredentials: true,
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });
  }

  return socketInstance;
};

import type { Socket } from "socket.io-client";

export interface ServerToClientEvents {
  "connection:ready": (payload: {
    socketId: string;
    authenticated: boolean;
  }) => void;
}

export interface ClientToServerEvents {
  ping: (callback: (res: { ok: boolean; timestamp: number }) => void) => void;
}

export type AppClientSocket = Socket<
  ServerToClientEvents,
  ClientToServerEvents
>;

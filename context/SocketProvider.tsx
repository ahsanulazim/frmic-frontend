"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useAuth } from "@/context/AuthProvider";
import { getSocket } from "@/lib/socket";
import type { AppClientSocket } from "@/types/socket";

type SocketContextType = {
  socket: AppClientSocket | null;
  isConnected: boolean;
};

const SocketContext = createContext<SocketContextType>({
  socket: null,
  isConnected: false,
});

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const [socket, setSocket] = useState<AppClientSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (loading) return;

    const clientSocket = getSocket();
    setSocket(clientSocket);

    let isMounted = true;

    const handleConnect = () => {
      if (isMounted) setIsConnected(true);
    };

    const handleDisconnect = () => {
      if (isMounted) setIsConnected(false);
    };

    const handleConnectError = () => {
      if (isMounted) setIsConnected(false);
    };

    clientSocket.on("connect", handleConnect);
    clientSocket.on("disconnect", handleDisconnect);
    clientSocket.on("connect_error", handleConnectError);

    const syncConnection = async () => {
      try {
        const token = user ? await user.getIdToken() : null;
        if (!isMounted) return;

        clientSocket.auth = token ? { token } : {};

        if (clientSocket.connected) {
          clientSocket.disconnect();
        }
        clientSocket.connect();
      } catch {
        if (!isMounted) return;
        clientSocket.auth = {};
        if (!clientSocket.connected) {
          clientSocket.connect();
        }
      }
    };

    void syncConnection();

    return () => {
      isMounted = false;
      clientSocket.off("connect", handleConnect);
      clientSocket.off("disconnect", handleDisconnect);
      clientSocket.off("connect_error", handleConnectError);
    };
  }, [user, loading]);

  const value = useMemo(
    () => ({
      socket,
      isConnected,
    }),
    [socket, isConnected],
  );

  return <SocketContext value={value}>{children}</SocketContext>;
}

export function useSocket(): SocketContextType {
  return useContext(SocketContext);
}

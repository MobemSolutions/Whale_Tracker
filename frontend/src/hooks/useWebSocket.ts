import { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";
import { config } from "../lib/config";
import type { Stats, Transaction } from "../types";

type ConnectionState = "connecting" | "connected" | "disconnected";

export const useWebSocket = (url: string) => {
  const socketRef = useRef<Socket | null>(null);
  const [connectionState, setConnectionState] =
    useState<ConnectionState>("connecting");
  const [connectedClients, setConnectedClients] = useState(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    const socket = io(url, {
      transports: ["websocket", "polling"],
      reconnectionAttempts: config.maxReconnectAttempts,
      reconnectionDelay: config.reconnectDelay,
    });
    socketRef.current = socket;

    socket.on("connect", () => setConnectionState("connected"));
    socket.on("disconnect", () => setConnectionState("disconnected"));
    socket.io.on("reconnect_attempt", () => setConnectionState("connecting"));

    socket.on("clients:count", (count: number) => setConnectedClients(count));
    socket.on("stats:update", (nextStats: Stats) => setStats(nextStats));

    socket.on("whale:transaction", (transaction: Transaction) => {
      if ((transaction.valueUsd ?? 0) < config.minDisplayUsd) return;
      setTransactions((prev) =>
        [transaction, ...prev].slice(0, config.feedLength)
      );
    });

    return () => {
      socket.disconnect();
    };
  }, [url]);

  return { connectionState, connectedClients, transactions, stats };
};

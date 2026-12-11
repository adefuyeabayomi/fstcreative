import { io, type Socket } from "socket.io-client";
import type { RealtimeEvents } from "./realtime.types";

const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL?.trim() || "http://localhost:8080";

export function createRealtimeConnection(): Socket<RealtimeEvents, RealtimeEvents> {
  return io(socketUrl, { withCredentials: true });
}

export function closeRealtimeConnection(socket: Socket) {
  socket.disconnect();
}

export type { RealtimeEvents, RealtimeMessage } from "./realtime.types";

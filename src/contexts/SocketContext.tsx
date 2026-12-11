import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from "react";
import { type Socket } from "socket.io-client";
import {
  closeRealtimeConnection,
  createRealtimeConnection,
  type RealtimeEvents,
} from "@/lib/services";

// Define the shape of the context value
interface SocketContextType {
  socket: Socket<RealtimeEvents, RealtimeEvents> | null;
}

// Create a context with an initial value of null
const SocketContext = createContext<SocketContextType | undefined>(undefined);

// Custom hook to use the SocketContext
export const useSocket = (): SocketContextType => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error("useSocket must be used within a SocketProvider");
  }
  return context;
};

// Define the Props type for the provider
interface SocketProviderProps {
  children: ReactNode;
}

// Socket Provider component that wraps your app
export const SocketProvider: React.FC<SocketProviderProps> = ({ children }) => {
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    // Initialize the socket connection
    const socketInstance = createRealtimeConnection();

    setSocket(socketInstance);

    // Clean up the connection when the component unmounts
    return () => {
      closeRealtimeConnection(socketInstance);
    };
  }, []);

  const contextValue = useMemo(() => ({ socket }), [socket]);

  return (
    <SocketContext.Provider value={contextValue}>
      {children}
    </SocketContext.Provider>
  );
};

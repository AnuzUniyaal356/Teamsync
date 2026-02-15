"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { io as ClientIO } from "socket.io-client";

type SocketContextType = {
  socket: any | null;
  isConnected: boolean;
  serverId: string | null;
  redisEnabled: boolean;
  connectionError: string | null;
};

const SocketContext = createContext<SocketContextType>({
  socket: null,
  isConnected: false,
  serverId: null,
  redisEnabled: false,
  connectionError: null
});

export const useSocket = () => {
  return useContext(SocketContext);
};

export const SocketProvider = ({ children }: { children: React.ReactNode }) => {
  const [socket, setSocket] = useState<any>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [serverId, setServerId] = useState<string | null>(null);
  const [redisEnabled, setRedisEnabled] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);

  useEffect(() => {
    // NGINX handles load balancing - single URL
    const servers = [
      process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost"
    ];
    
    let socketInstance: any = null;
    let connectionAttempts = 0;
    const maxAttempts = 3;
    
    const connectToServer = (index: number) => {
      if (index >= servers.length) {
        setConnectionError("All servers failed to connect");
        console.error("❌ All servers failed to connect");
        return;
      }
      
      const serverUrl = servers[index];
      console.log(`🔌 Attempting connection to NGINX: ${serverUrl} (attempt ${connectionAttempts + 1})`);
      
      try {
        socketInstance = ClientIO(serverUrl, {
          path: "/api/socket/io",
          addTrailingSlash: false,
          transports: ["polling", "websocket"],
          reconnection: true,
          reconnectionAttempts: 5,
          reconnectionDelay: 1000,
          reconnectionDelayMax: 5000,
          timeout: 20000,
          withCredentials: true,
          forceNew: true
        });

        socketInstance.on("connect", () => {
          console.log(`✅ Connected through NGINX to: ${serverUrl}`);
          setIsConnected(true);
          setConnectionError(null);
          connectionAttempts = 0;
        });

        socketInstance.on("server:info", (data: { serverId: string; redisEnabled: boolean }) => {
          console.log(`🆔 Connected to backend server ID: ${data.serverId}`);
          console.log(`📦 Redis: ${data.redisEnabled ? 'ENABLED' : 'DISABLED'}`);
          setServerId(data.serverId);
          setRedisEnabled(data.redisEnabled);
        });

        socketInstance.on("connect_error", (error: Error) => {
          console.log(`❌ Failed to connect through NGINX:`, error.message);
          connectionAttempts++;
          
          if (socketInstance) {
            socketInstance.disconnect();
            socketInstance.removeAllListeners();
          }
          
          if (connectionAttempts >= maxAttempts) {
            setConnectionError(`NGINX connection failed: ${error.message}`);
            console.error("❌ NGINX load balancer not reachable");
          } else {
            console.log(`🔄 Retrying NGINX connection (${connectionAttempts}/${maxAttempts})...`);
            setTimeout(() => connectToServer(index), 2000);
          }
        });

        socketInstance.on("disconnect", (reason: string) => {
          console.log("❌ Disconnected from NGINX:", reason);
          setIsConnected(false);
          
          if (reason === "io server disconnect") {
            // Server disconnected, try to reconnect
            connectToServer(0);
          }
        });

        socketInstance.on("reconnect", (attemptNumber: number) => {
          console.log(`🔄 Reconnected through NGINX after ${attemptNumber} attempts`);
        });

        socketInstance.on("server:stats", (stats: any) => {
          console.log("📊 Backend server stats:", stats);
        });

        setSocket(socketInstance);
      } catch (error: any) {
        console.error(`❌ Error creating socket connection:`, error);
        setConnectionError(error.message);
      }
    };

    connectToServer(0);

    return () => {
      if (socketInstance) {
        console.log("🧹 Cleaning up socket connection");
        socketInstance.removeAllListeners();
        socketInstance.disconnect();
      }
    };
  }, []);

  return (
    <SocketContext.Provider value={{ 
      socket, 
      isConnected, 
      serverId, 
      redisEnabled,
      connectionError 
    }}>
      {children}
    </SocketContext.Provider>
  );
};
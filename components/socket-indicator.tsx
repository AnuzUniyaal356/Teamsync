"use client";

import { useSocket } from "@/components/providers/socket-provider";
import { Badge } from "@/components/ui/badge";
import { useEffect, useState } from "react";

export const SocketIndicator = () => {
  const { isConnected, serverId } = useSocket();
  const [showDetails, setShowDetails] = useState(false);

  if (!isConnected) {
    return (
      <Badge 
        variant="outline" 
        className="bg-yellow-600/20 text-yellow-500 border-yellow-500/50 cursor-pointer"
        onClick={() => setShowDetails(!showDetails)}
        title="Click for details"
      >
        <div className="flex items-center gap-x-2">
          <div className="h-2 w-2 rounded-full bg-yellow-500 animate-pulse" />
          <span className="text-xs">Fallback: Polling</span>
        </div>
        {showDetails && (
          <div className="absolute top-8 right-0 bg-black/90 p-2 rounded text-xs text-white z-50">
            <div>Status: Disconnected</div>
            <div>Reconnecting...</div>
          </div>
        )}
      </Badge>
    );
  }

  return (
    <Badge 
      variant="outline" 
      className="bg-emerald-600/20 text-emerald-500 border-emerald-500/50 cursor-pointer"
      onClick={() => setShowDetails(!showDetails)}
      title="Click for server details"
    >
      <div className="flex items-center gap-x-2">
        <div className="h-2 w-2 rounded-full bg-emerald-500" />
        <span className="text-xs">Live: WebSocket</span>
        {serverId && (
          <span className="text-xs ml-1 opacity-70 hidden sm:inline">
            • {serverId}
          </span>
        )}
      </div>
      
      {/* Tooltip/Dropdown on click */}
      {showDetails && (
        <div className="absolute top-8 right-0 bg-black/90 p-3 rounded text-xs text-white z-50 min-w-[200px] shadow-xl border border-white/10">
          <div className="font-semibold mb-2">🔌 Connection Details</div>
          <div className="space-y-1">
            <div className="flex justify-between">
              <span className="text-gray-400">Status:</span>
              <span className="text-emerald-400">Connected</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Server:</span>
              <span className="text-white font-mono">{serverId || 'N/A'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Transport:</span>
              <span className="text-white">WebSocket</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Latency:</span>
              <span className="text-white">
                <ConnectionLatency />
              </span>
            </div>
          </div>
          <div className="mt-2 pt-2 border-t border-white/10 text-gray-500 text-[10px]">
            Click to {showDetails ? 'hide' : 'show'} details
          </div>
        </div>
      )}
    </Badge>
  );
};

// Helper component to show connection latency
const ConnectionLatency = () => {
  const [latency, setLatency] = useState<number | null>(null);
  const { socket } = useSocket();

  useEffect(() => {
    if (!socket) return;

    const measureLatency = () => {
      const start = Date.now();
      socket.emit('ping', () => {
        const duration = Date.now() - start;
        setLatency(duration);
      });
    };

    measureLatency();
    const interval = setInterval(measureLatency, 10000);

    return () => clearInterval(interval);
  }, [socket]);

  if (latency === null) return <span>measuring...</span>;
  
  return (
    <span className={latency > 100 ? 'text-yellow-400' : 'text-emerald-400'}>
      {latency}ms
    </span>
  );
};
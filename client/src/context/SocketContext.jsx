import React, { createContext, useState, useMemo } from 'react';

export const SocketContext = createContext(null);

/**
 * Socket Context Provider placeholder for Phase 6 Socket.io real-time event streaming.
 */
export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  // TODO: Phase 6 - Connect Socket.io client with JWT auth token on login
  const value = useMemo(() => ({
    socket,
    isConnected,
    setSocket,
    setIsConnected,
  }), [socket, isConnected]);

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

export default SocketContext;

"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import toast from 'react-hot-toast';

interface SocketContextType {
  socket: Socket | null;
}

const SocketContext = createContext<SocketContextType>({ socket: null });

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }: { children: React.ReactNode }) => {
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    
    if (!token || !userStr) return;

    const user = JSON.parse(userStr);
    const newSocket = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000', {
      auth: { token },
    });

    newSocket.on('connect', () => {
      console.log('Connected to socket server');
      newSocket.emit('join', user.id);
    });

    newSocket.on('review:completed', (data) => {
      toast.success(`Code review completed! Found ${data.issuesCount} issues.`, {
        duration: 5000,
        position: 'bottom-right',
        style: {
          background: '#1e293b',
          color: '#fff',
          border: '1px solid rgba(255,255,255,0.1)',
        },
      });
    });

    newSocket.on('review:failed', (data) => {
      toast.error(`Code review failed: ${data.error}`, {
        duration: 5000,
        position: 'bottom-right',
      });
    });

    newSocket.on('repo:synced', (data) => {
      toast.success(data.message || `Repository synced! ${data.filesCount} files indexed.`, {
        duration: 5000,
        position: 'bottom-right',
      });
      // Trigger a global event or similar if needed, but for now toast is enough
    });

    newSocket.on('repo:sync_failed', (data) => {
      toast.error(`Repository sync failed: ${data.error}`, {
        duration: 5000,
        position: 'bottom-right',
      });
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, []);

  return (
    <SocketContext.Provider value={{ socket }}>
      {children}
    </SocketContext.Provider>
  );
};

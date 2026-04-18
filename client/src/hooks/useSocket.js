import { useState, useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';

export function useSocket() {
  const [connected, setConnected] = useState(false);
  const socketRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) return;

    const socket = io('/', {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    socketRef.current = socket;

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  const joinSession = useCallback((sessionId) => {
    socketRef.current?.emit('attendance:join', sessionId);
  }, []);

  const leaveSession = useCallback((sessionId) => {
    socketRef.current?.emit('attendance:leave', sessionId);
  }, []);

  const onAttendanceCount = useCallback((callback) => {
    socketRef.current?.on('attendance:count', callback);
    return () => socketRef.current?.off('attendance:count', callback);
  }, []);

  return {
    socket: socketRef.current,
    connected,
    joinSession,
    leaveSession,
    onAttendanceCount,
  };
}

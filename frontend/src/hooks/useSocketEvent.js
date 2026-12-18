// src/hooks/useSocketEvent.js
import { useEffect, useRef } from 'react';
import { socket, subscribeLocalRealtime } from '../services/socket';

export default function useSocketEvent(event, handler) {
  const handlerRef = useRef(handler);

  useEffect(() => {
    handlerRef.current = handler;
  }, [handler]);

  useEffect(() => {
    if (!event) return;

    const onSocket = (payload) => handlerRef.current?.(payload);
    const onLocal = (evt, payload) => {
      if (evt === event) handlerRef.current?.(payload);
    };

    socket.on(event, onSocket);
    const unsubLocal = subscribeLocalRealtime(onLocal);

    return () => {
      socket.off(event, onSocket);
      unsubLocal();
    };
  }, [event]);
}
// src/context/SocketContext.jsx
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  socket,
  connectSocket,
  disconnectSocket,
  subscribeLocalRealtime,
} from '../services/socket';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const [connected, setConnected] = useState(socket.connected);
  const [notifications, setNotifications] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [refreshTick, setRefreshTick] = useState(0);

  // Toast helper
  const pushToast = useCallback((message, type = 'info') => {
    const id = `T-${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Notifications (bell)
  const addNotification = useCallback((notif) => {
    setNotifications((prev) => [
      {
        id: `N-${Date.now()}-${Math.random()}`,
        read: false,
        createdAt: Date.now(),
        ...notif,
      },
      ...prev,
    ]);
  }, []);

  const markAsRead = useCallback((id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const manualRefresh = useCallback(() => {
    setRefreshTick((t) => t + 1);
    pushToast('Data refreshed', 'info');
  }, [pushToast]);

  // Connect socket after login / token available
  useEffect(() => {
    const init = () => {
      const token = localStorage.getItem('token');
      const rawUser = localStorage.getItem('user');
      if (!token) return;
      let user = null;
      try {
        user = rawUser ? JSON.parse(rawUser) : null;
      } catch {
        user = null;
      }
      connectSocket(user);
    };

    init();

    const onConnect = () => {
      setConnected(true);
      const rawUser = localStorage.getItem('user');
      let user = null;
      try {
        user = rawUser ? JSON.parse(rawUser) : null;
      } catch {}
      socket.emit('join_room', {
        role: user?.role || 'STAFF',
        station: user?.station || 'All Stations',
        userId: user?.id,
      });
      pushToast('Realtime connected', 'success');
    };

    const onDisconnect = () => {
      setConnected(false);
    };

    const onAuthChanged = () => init();

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    window.addEventListener('auth:changed', onAuthChanged);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      window.removeEventListener('auth:changed', onAuthChanged);
      disconnectSocket();
    };
  }, [pushToast]);

  // Global real-time listeners (bell + toasts) for both socket & local fallback
  useEffect(() => {
    const handleOrderReady = (payload) => {
      addNotification({
        title: 'Order ready to serve',
        description: `${payload?.orderId || 'Order'} is ready${
          payload?.table ? ` at ${payload.table}` : ''
        }`,
        type: 'order_ready',
      });
      pushToast(
        `🔔 Order ${payload?.orderId || ''} is ready to serve`,
        'success'
      );
    };

    const handleNewReservation = (payload) => {
      addNotification({
        title: 'New reservation request',
        description: `${payload?.customerName || 'Guest'} · ${
          payload?.guests || ''
        } guests · ${payload?.time || ''}`,
        type: 'reservation',
      });
      pushToast(`New reservation from ${payload?.customerName || 'Guest'}`, 'info');
    };

    const handleOrderNew = (payload) => {
      addNotification({
        title: 'New order received',
        description: `#${payload?.id || payload?.orderId || ''} · ${
          payload?.type || ''
        }`,
        type: 'order_new',
      });
    };

    const unsubLocal = subscribeLocalRealtime((event, payload) => {
      if (event === 'order:ready') handleOrderReady(payload);
      if (event === 'reservation:new') handleNewReservation(payload);
      if (event === 'order:new') handleOrderNew(payload);
    });

    const onSocketOrderReady = (p) => handleOrderReady(p);
    const onSocketResNew = (p) => handleNewReservation(p);
    const onSocketOrderNew = (p) => handleOrderNew(p);

    socket.on('order:ready', onSocketOrderReady);
    socket.on('reservation:new', onSocketResNew);
    socket.on('order:new', onSocketOrderNew);

    return () => {
      unsubLocal();
      socket.off('order:ready', onSocketOrderReady);
      socket.off('reservation:new', onSocketResNew);
      socket.off('order:new', onSocketOrderNew);
    };
  }, [addNotification, pushToast]);

  const value = useMemo(
    () => ({
      socket,
      connected,
      notifications,
      unreadCount,
      toasts,
      refreshTick,
      markAsRead,
      markAllAsRead,
      addNotification,
      pushToast,
      dismissToast,
      manualRefresh,
    }),
    [
      connected,
      notifications,
      unreadCount,
      toasts,
      refreshTick,
      markAsRead,
      markAllAsRead,
      addNotification,
      pushToast,
      dismissToast,
      manualRefresh,
    ]
  );

  return (
    <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
  );
}

export const useSocketContext = () => {
  const ctx = useContext(SocketContext);
  if (!ctx) throw new Error('useSocketContext must be used inside SocketProvider');
  return ctx;
};
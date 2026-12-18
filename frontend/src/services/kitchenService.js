// src/services/kitchenService.js
import api from './api';
import { mockStore } from './mock/mockStore';

const delay = (ms = 150) => new Promise((res) => setTimeout(res, ms));

export const kitchenService = {
  // GET /kitchen/orders?station=
  async getKitchenOrders(params) {
    try {
      const { data } = await api.get('/kitchen/orders', { params });
      return data;
    } catch {
      await delay();
      // Only active kitchen-relevant orders
      return mockStore.orders.filter((o) =>
        ['Sent to Kitchen', 'Preparing', 'Partially Ready', 'Ready'].includes(o.status)
      );
    }
  },

  // GET /kitchen/prep-queue?station=&status=
  async getPrepQueue(params) {
    try {
      const { data } = await api.get('/kitchen/prep-queue', { params });
      return data;
    } catch {
      await delay();
      return [...mockStore.prepQueue];
    }
  },

  // PATCH /kitchen/orders/:id/start
  async startPreparing(orderId) {
    try {
      const { data } = await api.patch(`/kitchen/orders/${orderId}/start`);
      return data;
    } catch {
      await delay();
      mockStore.orders = mockStore.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'Preparing',
              items: o.items.map((item) => ({
                ...item,
                status: item.status === 'Queued' ? 'Cooking' : item.status,
              })),
            }
          : o
      );
      mockStore.prepQueue = mockStore.prepQueue.map((p) =>
        p.orderId === orderId && p.status === 'Queued'
          ? { ...p, status: 'Cooking', chef: 'Chef Saman' }
          : p
      );
      return mockStore.orders.find((o) => o.id === orderId);
    }
  },

  // PATCH /kitchen/orders/:id/ready
  async markReady(orderId) {
    try {
      const { data } = await api.patch(`/kitchen/orders/${orderId}/ready`);
      return data;
    } catch {
      await delay();
      mockStore.orders = mockStore.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'Ready',
              items: o.items.map((item) => ({ ...item, status: 'Ready' })),
            }
          : o
      );
      mockStore.prepQueue = mockStore.prepQueue.map((p) =>
        p.orderId === orderId ? { ...p, status: 'Ready' } : p
      );
      return mockStore.orders.find((o) => o.id === orderId);
    }
  },

  // PATCH /kitchen/items/:itemId/status  (Queued | Cooking | Ready | Delayed)
  async updateItemStatus(itemId, status) {
    try {
      const { data } = await api.patch(`/kitchen/items/${itemId}/status`, { status });
      return data;
    } catch {
      await delay();
      mockStore.prepQueue = mockStore.prepQueue.map((p) =>
        p.id === itemId
          ? {
              ...p,
              status,
              chef:
                status === 'Cooking' && p.chef === 'Unassigned'
                  ? 'Chef Kavindu'
                  : p.chef,
            }
          : p
      );

      const updated = mockStore.prepQueue.find((p) => p.id === itemId);
      if (updated) {
        // Sync order item status
        const order = mockStore.orders.find((o) => o.id === updated.orderId);
        if (order) {
          const matching = order.items.find(
            (i) => i.name === updated.dishName && i.qty === updated.qty
          );
          if (matching) matching.status = status;
        }
      }
      return updated;
    }
  },

  // POST /kitchen/orders/:id/notify  (Notify waiter & bump from KDS)
  async notifyWaiter(orderId) {
    try {
      const { data } = await api.post(`/kitchen/orders/${orderId}/notify`);
      return data;
    } catch {
      await delay();
      mockStore.orders = mockStore.orders.map((o) =>
        o.id === orderId ? { ...o, status: 'Served' } : o
      );
      mockStore.prepQueue = mockStore.prepQueue.filter((p) => p.orderId !== orderId);
      return mockStore.orders.find((o) => o.id === orderId);
    }
  },
};
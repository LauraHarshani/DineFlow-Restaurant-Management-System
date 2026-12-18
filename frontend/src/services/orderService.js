// src/services/orderService.js
import api from './api';
import { mockStore } from './mock/mockStore';

const delay = (ms = 150) => new Promise((res) => setTimeout(res, ms));

const recalcTotals = (items, discount = 0) => {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const serviceCharge = Math.round(subtotal * 0.1);
  const total = Math.max(0, subtotal + serviceCharge - discount);
  return { subtotal, serviceCharge, discount, total };
};

export const orderService = {
  // GET /orders?status=&type=&source=
  async getOrders(params) {
    try {
      const { data } = await api.get('/orders', { params });
      return data;
    } catch {
      await delay();
      return [...mockStore.orders];
    }
  },

  // GET /orders/:id
  async getOrderById(id) {
    try {
      const { data } = await api.get(`/orders/${id}`);
      return data;
    } catch {
      await delay();
      return mockStore.orders.find((o) => o.id === id) || null;
    }
  },

  // POST /orders
  async createOrder(data) {
    try {
      const res = await api.post('/orders', data);
      return res.data;
    } catch {
      await delay();
      const items = (data.items || []).map((item, idx) => ({
        id: `IT-${Date.now()}-${idx}`,
        name: item.name,
        qty: item.qty,
        price: item.price,
        station: item.station || 'Main Kitchen',
        note: item.note || '',
        status: 'Queued',
        checked: false,
      }));

      const discount = data.discount || 0;
      const totals = recalcTotals(items, discount);
      const nextNumber = 2051 + mockStore.orders.length;
      const nowTime = new Date().toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
      });

      const newOrder = {
        id: `ORD-${nextNumber}`,
        type: data.type || 'Dine-in', // Dine-in | Takeaway | Delivery
        tableId: data.tableId || null,
        counterNo: data.counterNo || null,
        time: nowTime,
        waiter: data.waiter || 'Nimali Silva',
        items,
        ...totals,
        status: 'Sent to Kitchen',
        source: data.source || 'POS', // POS | QR
        urgent: false,
        delayed: false,
        createdAt: Date.now(),
      };

      mockStore.orders = [newOrder, ...mockStore.orders];

      // Push each item to KDS prep queue
      const prepItems = items.map((item, idx) => ({
        id: `PR-${Date.now()}-${idx}`,
        orderId: newOrder.id,
        tableLabel: newOrder.tableId
          ? `Table ${newOrder.tableId}`
          : `Takeaway ${newOrder.counterNo || ''}`.trim(),
        dishName: item.name,
        qty: item.qty,
        station: item.station,
        chef: 'Unassigned',
        status: 'Queued',
        createdAt: Date.now(),
      }));
      mockStore.prepQueue = [...prepItems, ...mockStore.prepQueue];

      // Dine-in table → Occupied
      if (newOrder.tableId) {
        mockStore.tables = mockStore.tables.map((t) =>
          t.id === newOrder.tableId
            ? {
                ...t,
                status: 'Occupied',
                note: `#${newOrder.id} · LKR ${newOrder.total}`,
              }
            : t
        );
      }

      return newOrder;
    }
  },

  // PATCH /orders/:id/status
  async updateStatus(id, status) {
    try {
      const { data } = await api.patch(`/orders/${id}/status`, { status });
      return data;
    } catch {
      await delay();
      mockStore.orders = mockStore.orders.map((o) =>
        o.id === id ? { ...o, status } : o
      );
      // Order completed → free table
      if (['Completed', 'Cancelled'].includes(status)) {
        const order = mockStore.orders.find((o) => o.id === id);
        if (order?.tableId) {
          mockStore.tables = mockStore.tables.map((t) =>
            t.id === order.tableId
              ? { ...t, status: status === 'Completed' ? 'Cleaning' : 'Available' }
              : t
          );
        }
      }
      return mockStore.orders.find((o) => o.id === id);
    }
  },

  // POST /orders/:id/items (FR-054: add items to existing order)
  async addItems(id, items) {
    try {
      const { data } = await api.post(`/orders/${id}/items`, { items });
      return data;
    } catch {
      await delay();
      const order = mockStore.orders.find((o) => o.id === id);
      if (!order) return null;

      const newItems = items.map((item, idx) => ({
        id: `IT-${Date.now()}-${idx}`,
        name: item.name,
        qty: item.qty,
        price: item.price,
        station: item.station || 'Main Kitchen',
        note: item.note || '',
        status: 'Queued',
        checked: false,
      }));

      order.items = [...order.items, ...newItems];
      Object.assign(order, recalcTotals(order.items, order.discount || 0));

      // Also add to prep queue
      const prepItems = newItems.map((item, idx) => ({
        id: `PR-${Date.now()}-${idx}`,
        orderId: order.id,
        tableLabel: order.tableId ? `Table ${order.tableId}` : 'Takeaway',
        dishName: item.name,
        qty: item.qty,
        station: item.station,
        chef: 'Unassigned',
        status: 'Queued',
        createdAt: Date.now(),
      }));
      mockStore.prepQueue = [...prepItems, ...mockStore.prepQueue];

      return order;
    }
  },

  // PATCH /orders/:id/cancel (FR-055: cancellation reason required)
  async cancelOrder(id, reason) {
    try {
      const { data } = await api.patch(`/orders/${id}/cancel`, { reason });
      return data;
    } catch {
      await delay();
      mockStore.orders = mockStore.orders.map((o) =>
        o.id === id ? { ...o, status: 'Cancelled', cancelReason: reason } : o
      );
      const order = mockStore.orders.find((o) => o.id === id);
      if (order?.tableId) {
        mockStore.tables = mockStore.tables.map((t) =>
          t.id === order.tableId ? { ...t, status: 'Available' } : t
        );
      }
      return order;
    }
  },
};
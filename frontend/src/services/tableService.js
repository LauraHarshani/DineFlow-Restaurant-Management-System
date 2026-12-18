// src/services/tableService.js
import api from './api';
import { mockStore } from './mock/mockStore';

const delay = (ms = 150) => new Promise((res) => setTimeout(res, ms));

export const tableService = {
  // GET /tables
  async getTables(params) {
    try {
      const { data } = await api.get('/tables', { params });
      return data;
    } catch {
      await delay();
      return [...mockStore.tables];
    }
  },

  // POST /tables
  async createTable(payload) {
    try {
      const { data } = await api.post('/tables', payload);
      return data;
    } catch {
      await delay();
      const newTable = {
        id: payload.id || payload.tableNumber,
        seats: Number(payload.seats || payload.seatingCapacity),
        status: payload.status || 'Available',
        zone: payload.zone || payload.floorZone,
        shape: payload.shape || payload.layoutShape,
        waiter: payload.waiter || payload.assignedWaiter || 'Unassigned',
        qrEnabled: payload.qrEnabled ?? true,
        note: payload.status === 'Available' ? 'Ready for walk-in' : '',
      };
      mockStore.tables = [newTable, ...mockStore.tables];
      return newTable;
    }
  },

  // PUT /tables/:id
  async updateTable(id, payload) {
    try {
      const { data } = await api.put(`/tables/${id}`, payload);
      return data;
    } catch {
      await delay();
      mockStore.tables = mockStore.tables.map((t) =>
        t.id === id ? { ...t, ...payload } : t
      );
      return mockStore.tables.find((t) => t.id === id);
    }
  },

  // DELETE /tables/:id
  async deleteTable(id) {
    try {
      const { data } = await api.delete(`/tables/${id}`);
      return data;
    } catch {
      await delay();
      mockStore.tables = mockStore.tables.filter((t) => t.id !== id);
      return { success: true, id };
    }
  },

  // PATCH /tables/:id/status  (Available | Occupied | Reserved | Cleaning)
  async updateStatus(id, status) {
    try {
      const { data } = await api.patch(`/tables/${id}/status`, { status });
      return data;
    } catch {
      await delay();
      mockStore.tables = mockStore.tables.map((t) =>
        t.id === id
          ? {
              ...t,
              status,
              note: status === 'Available' ? 'Ready for walk-in' : t.note,
            }
          : t
      );
      return mockStore.tables.find((t) => t.id === id);
    }
  },

  // POST /tables/combine
  async combineTables(tableIds) {
    try {
      const { data } = await api.post('/tables/combine', { tableIds });
      return data;
    } catch {
      await delay();
      return { combinedIds: tableIds, status: 'Combined' };
    }
  },
};
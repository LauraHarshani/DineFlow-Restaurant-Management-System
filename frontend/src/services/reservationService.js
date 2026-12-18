// src/services/reservationService.js
import api from './api';
import { mockStore } from './mock/mockStore';

const delay = (ms = 150) => new Promise((res) => setTimeout(res, ms));

const TABLE_STATUS_BY_RESERVATION = {
  Confirmed: 'Reserved',
  'Checked-in': 'Occupied',
  Cancelled: 'Available',
  Rejected: 'Available',
  'No-show': 'Available',
  Completed: 'Cleaning',
};

export const reservationService = {
  // GET /reservations
  async getReservations(params) {
    try {
      const { data } = await api.get('/reservations', { params });
      return data;
    } catch {
      await delay();
      return [...mockStore.reservations];
    }
  },

  // POST /reservations
  async createReservation(payload) {
    try {
      const { data } = await api.post('/reservations', payload);
      return data;
    } catch {
      await delay();
      const nextNum = 4012 + mockStore.reservations.length;
      const newReservation = {
        id: `RES-${nextNum}`,
        customerName: payload.customerName,
        contactNumber: payload.contactNumber,
        email: payload.email || '',
        date: payload.date,
        time: payload.timeSlot || payload.time,
        guests: Number(payload.guestCount || payload.guests),
        tableId: payload.tableId,
        status: 'Pending',
        notes: payload.notes || '',
        sendNotification: payload.sendNotification ?? true,
      };
      mockStore.reservations = [newReservation, ...mockStore.reservations];
      return newReservation;
    }
  },

  // PATCH /reservations/:id/status
  async updateStatus(id, status) {
    try {
      const { data } = await api.patch(`/reservations/${id}/status`, { status });
      return data;
    } catch {
      await delay();
      mockStore.reservations = mockStore.reservations.map((r) =>
        r.id === id ? { ...r, status } : r
      );
      const updated = mockStore.reservations.find((r) => r.id === id);

      // Sync table status (SRS FR-034 / FR-092)
      const tableStatus = TABLE_STATUS_BY_RESERVATION[status];
      if (updated && tableStatus) {
        mockStore.tables = mockStore.tables.map((t) =>
          t.id === updated.tableId
            ? {
                ...t,
                status: tableStatus,
                note:
                  tableStatus === 'Available'
                    ? 'Ready for walk-in'
                    : tableStatus === 'Reserved'
                    ? `Reserved ${updated.time} · ${updated.customerName}`
                    : tableStatus === 'Occupied'
                    ? `#${updated.id} · ${updated.guests} Guests`
                    : t.note,
              }
            : t
        );
      }
      return updated;
    }
  },

  // GET /reservations/availability?date=&time=&guests=
  async getAvailability({ date, timeSlot, guests } = {}) {
    try {
      const { data } = await api.get('/reservations/availability', {
        params: { date, time: timeSlot, guests },
      });
      return data;
    } catch {
      await delay();
      const guestCount = Number(guests || 0);

      // Tables already reserved/occupied for this date + slot
      const conflictingTableIds = mockStore.reservations
        .filter(
          (r) =>
            r.date === date &&
            r.time === timeSlot &&
            ['Pending', 'Confirmed', 'Checked-in'].includes(r.status)
        )
        .map((r) => r.tableId);

      const availableTables = mockStore.tables.filter(
        (t) =>
          t.status === 'Available' &&
          !conflictingTableIds.includes(t.id) &&
          (!guestCount || t.seats >= guestCount)
      );

      return {
        date,
        timeSlot,
        timeSlots: mockStore.timeSlots.map((s) => ({
          ...s,
          hasConflict: s.slot === timeSlot && availableTables.length === 0,
        })),
        availableTables,
        hasConflict: availableTables.length === 0,
      };
    }
  },
};
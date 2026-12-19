// src/services/reservationService.js
import api from './api';
import { mockStore } from './mock/mockStore';
import * as socketModule from './socket';

// Safe wrapper: socket.js එකේ emitLocalRealtimeEvent නැත්නම් error නොදී ignore කරයි
const emitLocalRealtimeEvent =
  typeof socketModule.emitLocalRealtimeEvent === 'function'
    ? socketModule.emitLocalRealtimeEvent
    : () => {};

const delay = (ms = 150) => new Promise((res) => setTimeout(res, ms));

const TABLE_STATUS_BY_RESERVATION = {
  Confirmed: 'Reserved',
  'Checked-in': 'Occupied',
  Cancelled: 'Available',
  Rejected: 'Available',
  'No-show': 'Available',
  Completed: 'Cleaning',
};

const ACTIVE_RESERVATION_STATUSES = ['Pending', 'Confirmed', 'Checked-in'];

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
      // Backend එකෙන් emit නොකළොත් local UI sync සඳහා
      emitLocalRealtimeEvent('reservation:new', data);
      return data;
    } catch {
      await delay();

      const maxNum = mockStore.reservations.reduce((max, r) => {
        const num = Number(String(r.id).replace('RES-', ''));
        return Number.isFinite(num) && num > max ? num : max;
      }, 4011);

      const newReservation = {
        id: `RES-${maxNum + 1}`,
        customerName: payload.customerName,
        contactNumber: payload.contactNumber,
        email: payload.email || '',
        date: payload.date,
        time: payload.timeSlot || payload.time,
        guests: Number(payload.guestCount || payload.guests || 1),
        tableId: payload.tableId,
        status: 'Pending',
        notes: payload.notes || payload.specialRequests || '',
        sendNotification: payload.sendNotification ?? true,
      };

      mockStore.reservations = [newReservation, ...mockStore.reservations];

      // Realtime broadcast → Staff ReservationsDashboard + Notification Bell
      emitLocalRealtimeEvent('reservation:new', newReservation);

      return newReservation;
    }
  },

  // PATCH /reservations/:id/status
  async updateStatus(id, status) {
    try {
      const { data } = await api.patch(`/reservations/${id}/status`, { status });
      emitLocalRealtimeEvent('reservation:status_updated', data);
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

        // TableOverview live update
        const updatedTable = mockStore.tables.find((t) => t.id === updated.tableId);
        if (updatedTable) {
          emitLocalRealtimeEvent('table:status_updated', updatedTable);
        }
      }

      // ReservationsDashboard live update
      emitLocalRealtimeEvent('reservation:status_updated', updated);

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

      // Tables already reserved/occupied for this exact date + slot
      const conflictingTableIds = mockStore.reservations
        .filter(
          (r) =>
            r.date === date &&
            r.time === timeSlot &&
            ACTIVE_RESERVATION_STATUSES.includes(r.status)
        )
        .map((r) => r.tableId);

      const availableTables = mockStore.tables.filter((t) => {
        if (conflictingTableIds.includes(t.id)) return false;
        if (t.status === 'Cleaning') return false;
        // Today's occupied tables cannot be booked immediately
        if (date === '2026-12-07' && t.status === 'Occupied') return false;
        if (guestCount && t.seats < guestCount) return false;
        return true;
      });

      // Calculate each time slot availability
      const timeSlots = mockStore.timeSlots.map((s) => {
        const slotConflicts = mockStore.reservations
          .filter(
            (r) =>
              r.date === date &&
              r.time === s.slot &&
              ACTIVE_RESERVATION_STATUSES.includes(r.status)
          )
          .map((r) => r.tableId);

        const slotHasTable = mockStore.tables.some(
          (t) =>
            !slotConflicts.includes(t.id) &&
            t.status !== 'Cleaning' &&
            !(date === '2026-12-07' && t.status === 'Occupied') &&
            (!guestCount || t.seats >= guestCount)
        );

        return {
          ...s,
          status: s.status === 'Full' || !slotHasTable ? 'Full' : s.status,
          hasConflict: !slotHasTable,
        };
      });

      return {
        date,
        timeSlot,
        timeSlots,
        availableTables,
        hasConflict: availableTables.length === 0,
      };
    }
  },
};
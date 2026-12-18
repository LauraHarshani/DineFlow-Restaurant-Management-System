// src/services/mock/mockStore.js
const now = Date.now();
const minsAgo = (m) => now - m * 60 * 1000;

export const mockStore = {
  tables: [
    { id: 'T-01', seats: 2, status: 'Available', zone: 'Main Dining', shape: 'Square (4-top)', waiter: 'Nimali Silva', qrEnabled: true, note: 'Ready for walk-in' },
    { id: 'T-02', seats: 4, status: 'Occupied', zone: 'Main Dining', shape: 'Square (4-top)', waiter: 'Nimali Silva', qrEnabled: true, note: '#ORD-2045 · 4 Guests · LKR 1300' },
    { id: 'T-03', seats: 4, status: 'Available', zone: 'Main Dining', shape: 'Square (4-top)', waiter: 'Ruwan Bandara', qrEnabled: true, note: 'Ready for walk-in' },
    { id: 'T-04', seats: 4, status: 'Occupied', zone: 'Window Booth', shape: 'Square (4-top)', waiter: 'Ruwan Bandara', qrEnabled: true, note: '#ORD-2048 · 3 Guests · LKR 2033' },
    { id: 'T-05', seats: 6, status: 'Reserved', zone: 'Window Booth', shape: 'Rectangle (6-top)', waiter: 'Nimali Silva', qrEnabled: true, note: 'Reserved 7:30 PM · Dilshan Jayawardena' },
    { id: 'T-06', seats: 4, status: 'Cleaning', zone: 'Main Dining', shape: 'Square (4-top)', waiter: 'Amila Fernando', qrEnabled: true, note: 'Departed 2m ago · Resetting' },
    { id: 'T-07', seats: 2, status: 'Available', zone: 'Garden Patio', shape: 'Round (4-top)', waiter: 'Amila Fernando', qrEnabled: true, note: 'Ready for walk-in' },
    { id: 'T-08', seats: 6, status: 'Reserved', zone: 'Window Booth', shape: 'Rectangle (6-top)', waiter: 'Ruwan Bandara', qrEnabled: true, note: 'Reserved 7:00 PM · Kasun Perera' },
    { id: 'T-09', seats: 4, status: 'Occupied', zone: 'Garden Patio', shape: 'Square (4-top)', waiter: 'Amila Fernando', qrEnabled: true, note: '#ORD-2049 · 2 Guests · LKR 23000' },
    { id: 'T-10', seats: 8, status: 'Available', zone: 'Private Lounge', shape: 'Large Round (10-top)', waiter: 'Nimali Silva', qrEnabled: true, note: 'Ready for group booking' },
    { id: 'T-11', seats: 4, status: 'Available', zone: 'Garden Patio', shape: 'Round (4-top)', waiter: 'Amila Fernando', qrEnabled: true, note: 'Ready for walk-in' },
    { id: 'T-12', seats: 10, status: 'Available', zone: 'Private Lounge', shape: 'Large Round (10-top)', waiter: 'Ruwan Bandara', qrEnabled: true, note: 'VIP room ready' },
  ],

  reservations: [
    { id: 'RES-4012', customerName: 'Kasun Perera', contactNumber: '+94 77 412 8890', date: '2026-12-07', time: '7:00 PM', guests: 6, tableId: 'T-08', status: 'Pending', notes: '' },
    { id: 'RES-4013', customerName: 'Dilshan Jayawardena', contactNumber: '+94 71 889 2310', date: '2026-12-07', time: '7:30 PM', guests: 4, tableId: 'T-05', status: 'Confirmed', notes: '' },
    { id: 'RES-4014', customerName: 'Amaya Senanayake', contactNumber: '+94 76 301 5542', date: '2026-12-07', time: '6:30 PM', guests: 3, tableId: 'T-04', status: 'Checked-in', notes: '' },
    { id: 'RES-4015', customerName: 'Tharindu Mendis', contactNumber: '+94 77 920 1144', date: '2026-12-07', time: '8:00 PM', guests: 2, tableId: 'T-07', status: 'Pending', notes: '' },
  ],

  timeSlots: [
    { slot: '6:00 PM', status: 'Open' },
    { slot: '6:30 PM', status: 'Open' },
    { slot: '7:00 PM', status: 'Open' },
    { slot: '7:30 PM', status: '2 left' },
    { slot: '8:00 PM', status: 'Open' },
    { slot: '8:30 PM', status: 'Full' },
  ],

  orders: [
    {
      id: 'ORD-2044', type: 'Dine-in', tableId: 'T-05', time: '6:10 PM', waiter: 'Nimali Silva',
      items: [
        { id: 'IT-4401', name: 'Truffle Mushroom Risotto', qty: 2, price: 3200, station: 'Main Kitchen', note: 'Nut allergy — strict prep', status: 'Cooking', checked: true },
        { id: 'IT-4402', name: 'Herb Crusted Lamb Chops', qty: 2, price: 3800, station: 'Main Kitchen', note: 'Medium rare', status: 'Cooking', checked: false },
      ],
      subtotal: 14000, serviceCharge: 1400, discount: 0, total: 15400,
      status: 'Preparing', urgent: true, delayed: true, source: 'POS', createdAt: minsAgo(25),
    },
    {
      id: 'ORD-2045', type: 'Dine-in', tableId: 'T-02', time: '6:28 PM', waiter: 'Nimali Silva',
      items: [
        { id: 'IT-4501', name: 'Classic Margherita Pizza', qty: 2, price: 2800, station: 'Main Kitchen', note: 'Extra basil', status: 'Ready', checked: true },
        { id: 'IT-4502', name: 'Iced Caramel Latte', qty: 2, price: 1100, station: 'Beverage Station', note: '', status: 'Cooking', checked: false },
      ],
      subtotal: 7800, serviceCharge: 780, discount: 440, total: 8140,
      status: 'Ready', urgent: false, delayed: false, source: 'POS', createdAt: minsAgo(14),
    },
    {
      id: 'ORD-2046', type: 'Takeaway', tableId: null, counterNo: '#4', time: '6:35 PM', waiter: 'Amila Fernando',
      items: [
        { id: 'IT-4601', name: 'Warm Chocolate Lava Cake', qty: 2, price: 1450, station: 'Dessert Station', note: 'Vanilla bean scoop', status: 'Ready', checked: true },
      ],
      subtotal: 2900, serviceCharge: 290, discount: 0, total: 3190,
      status: 'Preparing', urgent: false, delayed: true, source: 'QR', createdAt: minsAgo(19),
    },
    {
      id: 'ORD-2047', type: 'Dine-in', tableId: 'T-02', time: '6:40 PM', waiter: 'Nimali Silva',
      items: [
        { id: 'IT-4701', name: 'Classic Margherita Pizza', qty: 1, price: 2800, station: 'Main Kitchen', note: '', status: 'Ready', checked: true },
      ],
      subtotal: 2800, serviceCharge: 280, discount: 0, total: 3080,
      status: 'Ready', urgent: false, delayed: false, source: 'POS', createdAt: minsAgo(8),
    },
    {
      id: 'ORD-2048', type: 'Dine-in', tableId: 'T-04', time: '6:42 PM', waiter: 'Ruwan Bandara',
      items: [
        { id: 'IT-4801', name: 'Truffle Mushroom Risotto', qty: 2, price: 3200, station: 'Main Kitchen', note: '', status: 'Cooking', checked: false },
        { id: 'IT-4802', name: 'Crispy Calamari', qty: 1, price: 2100, station: 'Main Kitchen', note: 'Spicy aioli', status: 'Cooking', checked: false },
        { id: 'IT-4803', name: 'Fresh Lime Soda', qty: 2, price: 850, station: 'Beverage Station', note: '', status: 'Ready', checked: false },
      ],
      subtotal: 10200, serviceCharge: 1020, discount: 0, total: 11220,
      status: 'Preparing', urgent: false, delayed: false, source: 'POS', createdAt: minsAgo(11),
    },
    {
      id: 'ORD-2049', type: 'Dine-in', tableId: 'T-09', time: '6:51 PM', waiter: 'Amila Fernando',
      items: [
        { id: 'IT-4901', name: 'Grilled Salmon Fillet', qty: 2, price: 4200, station: 'Main Kitchen', note: 'No butter, extra lemon', status: 'Queued', checked: false },
        { id: 'IT-4902', name: 'Caesar Salad', qty: 1, price: 1650, station: 'Main Kitchen', note: 'Dressing on the side', status: 'Queued', checked: false },
      ],
      subtotal: 10050, serviceCharge: 1005, discount: 0, total: 11055,
      status: 'Sent to Kitchen', urgent: true, delayed: false, source: 'QR', createdAt: minsAgo(2),
    },
    {
      id: 'ORD-2050', type: 'Takeaway', tableId: null, counterNo: '#4', time: '6:55 PM', waiter: 'Nimali Silva',
      items: [
        { id: 'IT-5001', name: 'Chicken Kottu Special', qty: 2, price: 1800, station: 'Main Kitchen', note: '', status: 'Queued', checked: false },
      ],
      subtotal: 3600, serviceCharge: 360, discount: 0, total: 3960,
      status: 'Confirmed', urgent: false, delayed: false, source: 'POS', createdAt: minsAgo(1),
    },
  ],

  // KDS / Food Preparation Status queue (UI screenshot 1)
  prepQueue: [
    { id: 'PR-4801', orderId: 'ORD-2048', tableLabel: 'Table T-04', dishName: 'Chicken Kottu Special', qty: 2, station: 'Main Kitchen', chef: 'Chef Saman', status: 'Cooking', createdAt: minsAgo(11) },
    { id: 'PR-4802', orderId: 'ORD-2048', tableLabel: 'Table T-04', dishName: 'Grilled Salmon Fillet', qty: 1, station: 'Main Kitchen', chef: 'Chef Saman', status: 'Cooking', createdAt: minsAgo(11) },
    { id: 'PR-4803', orderId: 'ORD-2048', tableLabel: 'Table T-04', dishName: 'Fresh Lime Soda', qty: 2, station: 'Beverage Station', chef: 'Barista Nuwan', status: 'Ready', createdAt: minsAgo(4) },
    { id: 'PR-4601', orderId: 'ORD-2046', tableLabel: 'Takeaway', dishName: 'Truffle Mushroom Risotto', qty: 2, station: 'Main Kitchen', chef: 'Chef Kavindu', status: 'Delayed', createdAt: minsAgo(19) },
    { id: 'PR-4701', orderId: 'ORD-2047', tableLabel: 'Table T-02', dishName: 'Classic Margherita Pizza', qty: 1, station: 'Main Kitchen', chef: 'Chef Kavindu', status: 'Ready', createdAt: minsAgo(8) },
    { id: 'PR-4501', orderId: 'ORD-2045', tableLabel: 'Table T-08', dishName: 'Warm Chocolate Lava Cake', qty: 2, station: 'Dessert Station', chef: 'Chef Dilani', status: 'Cooking', createdAt: minsAgo(6) },
    { id: 'PR-4502', orderId: 'ORD-2045', tableLabel: 'Table T-08', dishName: 'Crispy Calamari', qty: 3, station: 'Main Kitchen', chef: 'Unassigned', status: 'Queued', createdAt: minsAgo(2) },
    { id: 'PR-4503', orderId: 'ORD-2045', tableLabel: 'Table T-08', dishName: 'Iced Caramel Latte', qty: 2, station: 'Beverage Station', chef: 'Unassigned', status: 'Queued', createdAt: minsAgo(2) },
  ],

  menu: [
    { id: 'M-01', name: 'Chicken Kottu Special', category: 'Mains', station: 'Main Kitchen', price: 1800 },
    { id: 'M-02', name: 'Truffle Mushroom Risotto', category: 'Mains', station: 'Main Kitchen', price: 3200 },
    { id: 'M-03', name: 'Grilled Salmon Fillet', category: 'Mains', station: 'Main Kitchen', price: 4200 },
    { id: 'M-04', name: 'Classic Margherita Pizza', category: 'Mains', station: 'Main Kitchen', price: 2800 },
    { id: 'M-05', name: 'Crispy Calamari', category: 'Starters', station: 'Main Kitchen', price: 2100 },
    { id: 'M-06', name: 'Fresh Lime Soda', category: 'Beverages', station: 'Beverage Station', price: 850 },
    { id: 'M-07', name: 'Iced Caramel Latte', category: 'Beverages', station: 'Beverage Station', price: 1100 },
    { id: 'M-08', name: 'Warm Chocolate Lava Cake', category: 'Desserts', station: 'Dessert Station', price: 1450 },
  ],

  waiters: ['Nimali Silva', 'Ruwan Bandara', 'Amila Fernando', 'Kasun Perera'],
};
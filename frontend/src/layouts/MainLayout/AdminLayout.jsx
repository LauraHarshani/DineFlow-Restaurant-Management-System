
import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import AdminSidebar from '../Sidebar/AdminSidebar';
import TopNavbar from '../Navbar/TopNavbar';

const ROUTE_META = {
  '/dashboard': {
    title: 'Dashboard',
    breadcrumb: 'DineFlow > Admin > Dashboard',
  },
  '/orders': {
    title: 'Orders',
    breadcrumb: 'DineFlow > Operations > Orders',
  },
  '/kitchen': {
    title: 'Kitchen (KDS)',
    breadcrumb: 'DineFlow > Operations > Kitchen (KDS)',
  },
  '/tables': {
    title: 'Tables & Reservations',
    breadcrumb: 'DineFlow > Operations > Tables & Reservations',
  },
  '/menu-management': {
    title: 'Menu & QR',
    breadcrumb: 'DineFlow > Catalog > Menu & QR',
  },
  '/customers': {
    title: 'Customers',
    breadcrumb: 'DineFlow > CRM > Customers',
  },
  '/billing': {
    title: 'Billing & Payments',
    breadcrumb: 'DineFlow > Finance > Billing & Payments',
  },
  '/inventory': {
    title: 'Inventory & Suppliers',
    breadcrumb: 'DineFlow > Stock > Inventory & Suppliers',
  },
  '/employees': {
    title: 'Employees',
    breadcrumb: 'DineFlow > HR > Employees',
  },
  '/attendance': {
    title: 'Attendance & Leave',
    breadcrumb: 'DineFlow > HR > Attendance & Leave',
  },
  '/promotions': {
    title: 'Discounts & Loyalty',
    breadcrumb: 'DineFlow > Marketing > Discounts & Loyalty',
  },
  '/reports': {
    title: 'Sales & Financial Reports',
    breadcrumb: 'DineFlow > Analytics > Reports',
  },
  '/settings': {
    title: 'System Settings',
    breadcrumb: 'DineFlow > Admin > System Settings',
  },
  '/profile': {
    title: 'My Profile',
    breadcrumb: 'DineFlow > Account > My Profile',
  },
  '/notifications': {
    title: 'Notifications',
    breadcrumb: 'DineFlow > Activity > All Notifications',
  },
};

const SUB_ROUTE_META = [
  {
    prefix: '/billing',
    title: 'Billing & Payments',
    breadcrumb: 'DineFlow > Finance > Billing & Payments',
  },
  {
    prefix: '/inventory',
    title: 'Inventory & Suppliers',
    breadcrumb: 'DineFlow > Stock > Inventory & Suppliers',
  },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();

  const meta =
    ROUTE_META[pathname] ||
    SUB_ROUTE_META.find((route) => pathname.startsWith(`${route.prefix}/`)) || {
      title: 'Dashboard',
      breadcrumb: 'DineFlow > Admin > Dashboard',
    };

  return (
    <div className="flex min-h-screen bg-app-background text-body-text">
      <AdminSidebar
        mobileOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopNavbar
          title={meta.title}
          breadcrumb={meta.breadcrumb}
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

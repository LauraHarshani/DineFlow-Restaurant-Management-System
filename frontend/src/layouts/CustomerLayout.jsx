import React, { useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { useCart } from "../context/CartContext";

const navLinks = [
  { label: "Home", path: "/" },
  { label: "Menu", path: "/menu" },
  { label: "About", path: "/about" },
  { label: "Reservations", path: "/reservations" },
  { label: "Contact", path: "/contact" },
];

export default function CustomerLayout() {
  const { cartCount } = useCart();
  const { pathname } = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path) =>
    path === "/" ? pathname === "/" : pathname.startsWith(path);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans flex flex-col">
      {/* ================= SHARED HEADER / NAVBAR ================= */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2.5 shrink-0"
          >
            <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-sm">
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 3v7a2 2 0 002 2h1v9m4-18v7a2 2 0 01-2 2H8m10-9v18m0-18c2 0 3 2 3 5s-1 5-3 5"
                />
              </svg>
            </div>
            <div className="leading-tight">
              <span className="block text-base font-bold text-slate-900">
                DineFlow
              </span>
              <span className="block text-[11px] text-slate-500">
                Restaurant Management System
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={
                  isActive(link.path)
                    ? "text-blue-600 border-b-2 border-blue-600 py-1"
                    : "text-slate-600 hover:text-blue-600 transition-colors"
                }
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-2.5">
            {/* Live Cart Button */}
            <Link
              to="/cart"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
            >
              <span>🛒</span>
              <span className="hidden sm:inline">Cart</span>
              {cartCount > 0 && (
                <span className="min-w-5 h-5 px-1 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>

            <Link
              to="/login"
              className="hidden sm:inline-flex px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Sign In
            </Link>

            <Link
              to="/scan-qr"
              className="hidden lg:inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-sm transition-colors"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 4h6v6H4V4zm10 0h6v6h-6V4zM4 14h6v6H4v-6zm10 3h2m4 0h-2m0-3v6"
                />
              </svg>
              Scan Table QR
            </Link>

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="md:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              {mobileMenuOpen ? (
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              ) : (
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-2 shadow-md">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-lg text-sm font-medium ${
                  isActive(link.path)
                    ? "bg-blue-50 text-blue-600"
                    : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                {link.label}
              </Link>
            ))}

            <div className="pt-3 mt-2 border-t border-slate-100 flex flex-col gap-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
              >
                Sign In
              </Link>
              <Link
                to="/scan-qr"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
              >
                Scan Table QR
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* ================= PAGE CONTENT ================= */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* ================= SHARED FOOTER ================= */}
      <footer className="bg-white border-t border-slate-200 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Brand Column */}
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4 3v7a2 2 0 002 2h1v9m4-18v7a2 2 0 01-2 2H8m10-9v18m0-18c2 0 3 2 3 5s-1 5-3 5"
                    />
                  </svg>
                </div>
                <div className="leading-tight">
                  <span className="block text-sm font-bold text-slate-900">
                    DineFlow
                  </span>
                  <span className="block text-[10px] text-slate-500">
                    Restaurant Management System
                  </span>
                </div>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Streamlined table QR ordering, digital menus, and effortless
                reservations for modern dining.
              </p>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                Open Now
              </div>
              <div className="flex items-center gap-2 pt-1">
                {["f", "in", "X"].map((social) => (
                  <a
                    key={social}
                    href="#social"
                    className="w-7 h-7 rounded-md bg-slate-100 hover:bg-blue-50 hover:text-blue-600 text-slate-600 text-xs font-semibold flex items-center justify-center transition-colors"
                  >
                    {social}
                  </a>
                ))}
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-sm font-bold text-slate-900 mb-3">
                Quick Links
              </h4>
              <ul className="space-y-2 text-xs text-slate-500">
                <li>
                  <Link to="/" className="hover:text-blue-600">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/menu" className="hover:text-blue-600">
                    Menu
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="hover:text-blue-600">
                    About
                  </Link>
                </li>
                <li>
                  <Link to="/reservations" className="hover:text-blue-600">
                    Reservations
                  </Link>
                </li>
                <li>
                  <Link to="/scan-qr" className="hover:text-blue-600">
                    Scan Table QR
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-blue-600">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>

            {/* Opening Hours */}
            <div>
              <h4 className="text-sm font-bold text-slate-900 mb-3">
                Opening Hours
              </h4>
              <div className="space-y-2.5 text-xs text-slate-500">
                <div>
                  <p className="font-semibold text-slate-700">
                    Monday – Thursday
                  </p>
                  <p>11:00 AM – 10:00 PM</p>
                </div>
                <div>
                  <p className="font-semibold text-slate-700">
                    Friday – Saturday
                  </p>
                  <p>11:00 AM – 11:00 PM</p>
                </div>
                <div>
                  <p className="font-semibold text-slate-700">Sunday</p>
                  <p>12:00 PM – 9:30 PM</p>
                </div>
              </div>
            </div>

            {/* Contact Details */}
            <div>
              <h4 className="text-sm font-bold text-slate-900 mb-3">
                Contact Details
              </h4>
              <ul className="space-y-2.5 text-xs text-slate-500">
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 mt-0.5">📍</span>
                  <span>4 Road, Homagama, Colombo</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-blue-600">📞</span>
                  <span>011 12345678</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-blue-600">✉️</span>
                  <span>hello@dineflow.lk</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Copyright Bar */}
          <div className="mt-10 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <p>© 2026 DineFlow. All rights reserved.</p>
            <div className="flex items-center gap-5">
              <Link to="/privacy" className="hover:text-slate-600">
                Privacy Policy
              </Link>
              <Link to="/terms" className="hover:text-slate-600">
                Terms of Service
              </Link>
              <Link to="/cookies" className="hover:text-slate-600">
                Cookie Policy
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

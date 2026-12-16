import React from "react";
import { Link } from "react-router-dom";

// Sample data for Featured Signature Dishes
const signatureDishes = [
  {
    id: 1,
    name: "Lagoon Crab Curry",
    description:
      "Slow-simmered mud crab in roasted Jaffna spice paste, fresh curry leaves, and coconut cream with warm sourdough.",
    tag: "Chef's Signature",
    price: "LKR 3,450",
    image:
      "https://images.unsplash.com/photo-1559742811-822873691df8?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 2,
    name: "Pan-Seared Seer & Risotto",
    description:
      "Line-caught Sri Lankan seer fish fillet seared in lemon-herb butter over creamy saffron risotto and charred asparagus.",
    tag: "Coastal Catch",
    price: "LKR 2,850",
    image:
      "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 3,
    name: "Spiced Short Rib Bowl",
    description:
      "Eight-hour braised beef short rib served over fragrant cardamom basmati rice with caramelized onions and herb salsa.",
    tag: "Guest Favorite",
    price: "LKR 3,600",
    image:
      "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80",
  },
];

// Features list for "Designed for Effortless Dining"
const diningFeatures = [
  {
    id: 1,
    title: "Instant Table QR Ordering",
    description:
      "Scan the code at your table to browse live dish availability, customize spice preferences, and track kitchen prep in real time.",
    icon: (
      <svg
        className="w-5 h-5 text-blue-600"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3 3h6v6H3V3zm12 0h6v6h-6V3zM3 15h6v6H3v-6zm12 3h2m4 0h-2m0-3v6m-4-3h2"
        />
      </svg>
    ),
  },
  {
    id: 2,
    title: "Effortless Table Reservations",
    description:
      "Pick your preferred seating area, party size, and time slot with instant confirmation for lunch, dinner, or family celebrations.",
    icon: (
      <svg
        className="w-5 h-5 text-blue-600"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
        />
      </svg>
    ),
  },
  {
    id: 3,
    title: "Member Loyalty Rewards",
    description:
      "Track your points balance, unlock seasonal tasting perks, and redeem dining credits directly at checkout.",
    icon: (
      <svg
        className="w-5 h-5 text-blue-600"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8V6m0 12v-2m9-4a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
  },
];

export default function CustomerHome() {
  return (
    <>
      {/* ================= HERO SECTION ================= */}
      <section className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Text Content */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                Open Today • 11:00 AM - 10:30 PM
              </div>

              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
                Fresh Colombo Dining, Ordered at Your Table
              </h1>

              <p className="text-base text-slate-600 leading-relaxed max-w-xl">
                Explore seasonal Sri Lankan coastal dishes and wood-fired
                favorites at DineFlow Homagama. Browse our live digital menu,
                reserve a table in seconds, or scan your table QR to order right
                away.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/menu"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-sm transition-colors"
                >
                  Explore Menu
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
                      d="M13 7l5 5m0 0l-5 5m5-5H6"
                    />
                  </svg>
                </Link>
                <Link
                  to="/reservations"
                  className="px-5 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Reserve a Table
                </Link>
              </div>
            </div>

            {/* Right Hero Image */}
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl shadow-lg border border-slate-200 aspect-[16/10] bg-slate-100">
                <img
                  src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80"
                  alt="DineFlow Restaurant Table Setting"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= FEATURED SIGNATURE DISHES ================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Featured Signature Dishes
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Prepared fresh to-order by our Homagama kitchen team using locally
              sourced ingredients.
            </p>
          </div>
          <Link
            to="/menu"
            className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            View Full Menu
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
                d="M9 5l7 7-7 7"
              />
            </svg>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {signatureDishes.map((dish) => (
            <div
              key={dish.id}
              className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:shadow-md transition-shadow flex flex-col"
            >
              <div className="overflow-hidden rounded-lg aspect-[16/10] bg-slate-100 mb-4">
                <img
                  src={dish.image}
                  alt={dish.name}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                {dish.name}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed flex-1">
                {dish.description}
              </p>
              <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-100">
                <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-medium">
                  {dish.tag}
                </span>
                <span className="text-sm font-bold text-blue-600">
                  {dish.price}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ================= ACTIVE PROMOTIONS & LOYALTY REWARDS ================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Active Promotions & Loyalty Rewards
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Earn points automatically every time you dine in or order with your
            table QR.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Promo Card 1 */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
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
                      d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
                    />
                  </svg>
                </div>
                <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-semibold">
                  DineFlow Rewards
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900">
                Earn 10 Points per LKR 1,000 Spent
              </h3>
              <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                Sign in before scanning your table QR to collect points on every
                meal. Redeem 500 points for complimentary desserts or priority
                Friday–Saturday table seating.
              </p>
            </div>

            <div className="flex items-center justify-between pt-5 mt-6 border-t border-slate-100">
              <span className="text-xs font-medium text-slate-500">
                500 pts = Free Signature Dessert
              </span>
              <Link
                to="/rewards"
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Join Rewards
              </Link>
            </div>
          </div>

          {/* Promo Card 2 */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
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
                      d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
                    />
                  </svg>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                  Active This Week
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900">
                2x Loyalty Points on Weeknight QR Orders
              </h3>
              <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                Dine with us Monday through Thursday between 5:00 PM and 9:00 PM
                and place your order via Table QR to receive double rewards
                points plus 15% off artisan mocktails.
              </p>
            </div>

            <div className="flex items-center justify-between pt-5 mt-6 border-t border-slate-100">
              <span className="text-xs font-medium text-slate-500">
                Valid Mon – Thu • Dine-In
              </span>
              <Link
                to="/scan-qr"
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Scan Table QR
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================= DESIGNED FOR EFFORTLESS DINING ================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Designed for Effortless Dining
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Everything you need before you arrive and while you are at the
            table.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {diningFeatures.map((feature) => (
            <div
              key={feature.id}
              className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm"
            >
              <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center mb-4">
                {feature.icon}
              </div>
              <h3 className="text-base font-bold text-slate-900">
                {feature.title}
              </h3>
              <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

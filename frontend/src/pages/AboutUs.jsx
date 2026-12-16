import React from "react";
import { Link } from "react-router-dom";

// Data for Kitchen & Service Standards cards
const serviceStandards = [
  {
    id: 1,
    title: "Daily Local Sourcing",
    description:
      "Fresh lagoon seafood, organic greens, and single-origin spices delivered every morning.",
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
          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
        />
      </svg>
    ),
  },
  {
    id: 2,
    title: "15-Minute Prep Target",
    description:
      "Digital kitchen routing ensures starters and mains reach your table hot and well-paced.",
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
          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
  },
  {
    id: 3,
    title: "Transparent Allergens",
    description:
      "Every digital menu item lists clear dietary tags, spice levels, and ingredient notes.",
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
          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
  },
  {
    id: 4,
    title: "Attentive Floor Hosts",
    description:
      "QR ordering handles the routine so our hosts can focus on warm, personal hospitality.",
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
          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
        />
      </svg>
    ),
  },
];

// Data for Our Space & Culinary Team cards
const spaceAndTeam = [
  {
    id: 1,
    title: "The Homagama Dining Room",
    badge: "68 Seats",
    description:
      "Sunlit oak tables, acoustic ceiling panels for comfortable conversation, a 14-seat private family alcove, and a breezy garden terrace for evening dining.",
    image:
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1000&q=80",
  },
  {
    id: 2,
    title: "Led by Chef Roshan Jayawardena",
    badge: "Open Kitchen",
    description:
      "With 16 years across Colombo and Singapore kitchens, Chef Roshan and Pastry Lead Nethmi Silva craft menus that honor Sri Lankan spice traditions with modern technique.",
    image:
      "https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=1000&q=80",
  },
];

export default function AboutUs() {
  return (
    <>
      {/* ================= HERO SECTION ================= */}
      <section className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Story Content */}
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-semibold">
                Our Story & Culinary Philosophy
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
                Thoughtful Sri Lankan Dining, Powered by Clarity
              </h1>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Founded in Homagama, Colombo, DineFlow brings together honest
                coastal Sri Lankan flavors and calm, modern hospitality. We
                believe great meals should never be slowed down by waiting for a
                menu or a bill.
              </p>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Every morning our kitchen partners with Negombo seafood
                suppliers and local upcountry farms, preparing fresh spice
                pastes, wood-fired breads, and seasonal plates from scratch
                while our table QR platform keeps service effortless.
              </p>
            </div>

            {/* Right Hero Image */}
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl shadow-lg border border-slate-200 aspect-[16/10] bg-slate-100">
                <img
                  src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80"
                  alt="DineFlow Restaurant Interior"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= KITCHEN & SERVICE STANDARDS ================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Kitchen & Service Standards
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Measurable care in every dish we plate and every table we serve.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {serviceStandards.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm"
            >
              <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center mb-4">
                {item.icon}
              </div>
              <h3 className="text-base font-bold text-slate-900">
                {item.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ================= OUR SPACE & CULINARY TEAM ================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Our Space & Culinary Team
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Built for relaxed weeknight dinners, family gatherings, and quiet
            lunch meetings.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {spaceAndTeam.map((card) => (
            <div
              key={card.id}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col"
            >
              <div className="overflow-hidden rounded-lg aspect-[16/9] bg-slate-100 mb-5">
                <img
                  src={card.image}
                  alt={card.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-lg font-bold text-slate-900">
                  {card.title}
                </h3>
                <span className="text-xs font-semibold text-blue-600 shrink-0">
                  {card.badge}
                </span>
              </div>
              <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                {card.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ================= CTA BANNER ================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              Ready to Dine With Us?
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Browse tonight's seasonal dishes or book your table at 4 Road,
              Homagama in just a few clicks.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/menu"
              className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-sm transition-colors"
            >
              View Menu
            </Link>
            <Link
              to="/reservations"
              className="px-5 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Make a Reservation
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

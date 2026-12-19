import { useNavigate } from "react-router-dom";
import { Clock, ConciergeBell, Leaf, ShieldCheck } from "lucide-react";
import Button from "../../../components/common/Button";
import StatusBadge from "../../../components/common/StatusBadge";

const SERVICE_STANDARDS = [
  {
    id: "sourcing",
    icon: Leaf,
    title: "Daily Local Sourcing",
    description:
      "Fresh lagoon seafood, organic greens, and single-origin spices delivered every morning.",
  },
  {
    id: "prep",
    icon: Clock,
    title: "15-Minute Prep Target",
    description:
      "Digital kitchen routing ensures starters and mains reach your table hot and well-paced.",
  },
  {
    id: "allergens",
    icon: ShieldCheck,
    title: "Transparent Allergens",
    description:
      "Every digital menu item lists clear dietary tags, spice levels, and ingredient notes.",
  },
  {
    id: "hosts",
    icon: ConciergeBell,
    title: "Attentive Floor Hosts",
    description:
      "QR ordering handles the routine so our hosts can focus on warm, personal hospitality.",
  },
];

const SPACE_AND_TEAM = [
  {
    id: "dining-room",
    title: "The Homagama Dining Room",
    highlight: "56 Seats",
    description:
      "Sunlit oak tables, acoustic ceiling panels for comfortable conversation, a 14-seat private family alcove, and a breezy garden terrace for evening dining.",
    image:
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1000&q=80",
    alt: "The Homagama Dining Room interior",
  },
  {
    id: "culinary-team",
    title: "Led by Chef Roshan Jayawardena",
    highlight: "Open Kitchen",
    description:
      "With 16 years across Colombo and Singapore kitchens, Chef Roshan and Pastry Lead Nethmi Silva craft menus that honor Sri Lankan spice traditions with modern techniques.",
    image:
      "https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=1000&q=80",
    alt: "DineFlow culinary team in the open kitchen",
  },
];

export default function AboutUsPage() {
  const navigate = useNavigate();

  return (
    <div className="space-y-12 pb-8">
      {/* Hero Section */}
      <section className="grid grid-cols-1 items-center gap-8 pt-2 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-6">
          <StatusBadge
            label="Our Story & Culinary Philosophy"
            variant="info"
            showDot={false}
          />

          <h1 className="text-[30px] leading-tight font-semibold tracking-tight text-[#0F172A] sm:text-[36px]">
            Thoughtful Sri Lankan
            <br />
            Dining, Powered by Clarity
          </h1>

          <p className="text-[14px] leading-6 text-[#64748B]">
            Founded in Homagama, Colombo, DineFlow brings together honest
            coastal Sri Lankan flavors and calm, modern hospitality. We believe
            great meals should never be slowed down by waiting for a menu or a
            bill.
          </p>

          <p className="text-[14px] leading-6 text-[#64748B]">
            Every morning our kitchen partners with Negombo seafood suppliers
            and local upcountry farms, preparing fresh spice pastes, wood-fired
            breads, and seasonal plates from scratch while our table QR platform
            keeps service effortless.
          </p>
        </div>

        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-[10px] border border-[#E2E8F0] bg-white shadow-xs">
            <img
              src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80"
              alt="DineFlow Homagama restaurant interior"
              className="h-[260px] w-full object-cover sm:h-[320px]"
            />
          </div>
        </div>
      </section>

      {/* Kitchen & Service Standards */}
      <section className="space-y-5">
        <div>
          <h2 className="text-[20px] font-semibold text-[#0F172A]">
            Kitchen &amp; Service Standards
          </h2>
          <p className="mt-1 text-[13px] text-[#64748B]">
            Measurable care in every dish we plate and every table we serve.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICE_STANDARDS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className="rounded-[10px] border border-[#E2E8F0] bg-white p-5"
              >
                <span className="inline-flex size-9 items-center justify-center rounded-[8px] bg-[#DBEAFE] text-[#2563EB]">
                  <Icon className="size-4" />
                </span>
                <h3 className="mt-4 text-[15px] font-semibold text-[#0F172A]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-[13px] leading-5 text-[#64748B]">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Our Space & Culinary Team */}
      <section className="space-y-5">
        <div>
          <h2 className="text-[20px] font-semibold text-[#0F172A]">
            Our Space &amp; Culinary Team
          </h2>
          <p className="mt-1 text-[13px] text-[#64748B]">
            Built for relaxed weeknight dinners, family gatherings, and quiet
            lunch meetings.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {SPACE_AND_TEAM.map((card) => (
            <article
              key={card.id}
              className="overflow-hidden rounded-[10px] border border-[#E2E8F0] bg-white p-4"
            >
              <img
                src={card.image}
                alt={card.alt}
                className="h-52 w-full rounded-[8px] object-cover"
              />
              <div className="mt-4 flex items-center justify-between gap-2">
                <h3 className="text-[16px] font-semibold text-[#0F172A]">
                  {card.title}
                </h3>
                <span className="shrink-0 text-[12px] font-medium text-[#2563EB]">
                  {card.highlight}
                </span>
              </div>
              <p className="mt-1.5 text-[13px] leading-5 text-[#64748B]">
                {card.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Bottom Call-to-Action Banner */}
      <section className="flex flex-col items-start justify-between gap-4 rounded-[10px] border border-[#E2E8F0] bg-white p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-[18px] font-semibold text-[#0F172A]">
            Ready to Dine With Us?
          </h2>
          <p className="mt-1 text-[13px] text-[#64748B]">
            Browse tonight&apos;s seasonal dishes or book your table at 4 Road,
            Homagama in just a few clicks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" onClick={() => navigate("/menu")}>
            View Menu
          </Button>
          <Button variant="secondary" onClick={() => navigate("/reservations")}>
            Make a Reservation
          </Button>
        </div>
      </section>
    </div>
  );
}

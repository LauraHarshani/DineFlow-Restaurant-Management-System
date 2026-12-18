import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Award,
  Calendar,
  ChevronRight,
  QrCode,
  Tag,
} from "lucide-react";
import Button from "../../../components/common/Button";
import StatusBadge from "../../../components/common/StatusBadge";

const FEATURED_DISHES = [
  {
    id: "dish-1",
    name: "Lagoon Crab Curry",
    description:
      "Slow-simmered mud crab in roasted Jaffna spice paste, fresh curry leaves, and coconut cream with warm sourdough.",
    tag: "Chef's Signature",
    price: 3450,
    image:
      "https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "dish-2",
    name: "Pan-Seared Seer & Risotto",
    description:
      "Line-caught Sri Lankan seer fish fillet seared in lemon herb butter over creamy saffron risotto and charred asparagus.",
    tag: "Coastal Catch",
    price: 2850,
    image:
      "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "dish-3",
    name: "Spiced Short Rib Bowl",
    description:
      "Eight-hour braised beef short rib served over fragrant cardamom basmati rice with caramelized onions and herb salsa.",
    tag: "Guest Favorite",
    price: 2600,
    image:
      "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80",
  },
];

const DINING_HIGHLIGHTS = [
  {
    id: "qr",
    icon: QrCode,
    title: "Instant Table QR Ordering",
    description:
      "Scan the code at your table to browse live dish availability, customize spice preferences, and track kitchen prep in real time.",
  },
  {
    id: "reservations",
    icon: Calendar,
    title: "Effortless Table Reservations",
    description:
      "Pick your preferred seating area, party size, and time slot with instant confirmation for lunch, dinner, or family celebrations.",
  },
  {
    id: "loyalty",
    icon: Award,
    title: "Member Loyalty Rewards",
    description:
      "Track your points balance, unlock seasonal tasting perks, and redeem dining credits directly at checkout.",
  },
];

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="space-y-14 pb-8">
      {/* Hero Section */}
      <section className="grid grid-cols-1 items-center gap-8 pt-2 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-6">
          <StatusBadge
            label="Open Today · 11:00 AM – 10:00 PM"
            variant="success"
            showDot
          />

          <h1 className="text-[32px] leading-tight font-semibold tracking-tight text-[#0F172A] sm:text-[40px]">
            Fresh Colombo Dining,
            <br />
            Ordered at Your Table
          </h1>

          <p className="max-w-xl text-[14px] leading-6 text-[#64748B]">
            Explore seasonal Sri Lankan coastal dishes and wood-fired favorites
            at DineFlow Homagama. Browse our live digital menu, reserve a table
            in seconds, or scan your table QR to order right away.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button variant="primary" onClick={() => navigate("/menu")}>
              <span>Explore Menu</span>
              <ArrowRight className="size-4" />
            </Button>
            <Button
              variant="secondary"
              onClick={() => navigate("/reservations")}
            >
              Reserve a Table
            </Button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-[10px] border border-[#E2E8F0] bg-white shadow-xs">
            <img
              src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80"
              alt="DineFlow Colombo candlelit dining table"
              className="h-[260px] w-full object-cover sm:h-[340px]"
            />
          </div>
        </div>
      </section>

      {/* Featured Signature Dishes */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-[20px] font-semibold text-[#0F172A]">
              Featured Signature Dishes
            </h2>
            <p className="mt-1 text-[13px] text-[#64748B]">
              Prepared fresh to order by our Homagama kitchen team using locally
              sourced ingredients.
            </p>
          </div>

          <Link
            to="/menu"
            className="inline-flex items-center gap-1 text-[13px] font-medium text-[#2563EB] hover:text-[#1D4ED8]"
          >
            <span>View Full Menu</span>
            <ChevronRight className="size-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {FEATURED_DISHES.map((dish) => (
            <article
              key={dish.id}
              onClick={() => navigate("/menu")}
              className="flex cursor-pointer flex-col overflow-hidden rounded-[10px] border border-[#E2E8F0] bg-white transition-shadow hover:shadow-md"
            >
              <div className="p-3 pb-0">
                <img
                  src={dish.image}
                  alt={dish.name}
                  className="h-44 w-full rounded-[8px] object-cover"
                />
              </div>

              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <h3 className="text-[15px] font-semibold text-[#0F172A]">
                    {dish.name}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-5 text-[#64748B]">
                    {dish.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#F1F5F9] pt-3">
                  <StatusBadge
                    label={dish.tag}
                    variant="info"
                    showDot={false}
                  />
                  <span className="text-[14px] font-semibold text-[#2563EB]">
                    LKR {dish.price.toLocaleString()}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Active Promotions & Loyalty Rewards */}
      <section className="space-y-5">
        <div>
          <h2 className="text-[20px] font-semibold text-[#0F172A]">
            Active Promotions &amp; Loyalty Rewards
          </h2>
          <p className="mt-1 text-[13px] text-[#64748B]">
            Earn points automatically every time you dine in or order with your
            table QR.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Card 1 */}
          <div className="flex flex-col justify-between rounded-[10px] border border-[#E2E8F0] bg-white p-5">
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex size-9 items-center justify-center rounded-[8px] bg-[#DBEAFE] text-[#2563EB]">
                  <Tag className="size-4" />
                </span>
                <StatusBadge
                  label="DineFlow Rewards"
                  variant="info"
                  showDot={false}
                />
              </div>

              <h3 className="mt-4 text-[16px] font-semibold text-[#0F172A]">
                Earn 10 Points per LKR 1,000 Spent
              </h3>
              <p className="mt-1.5 text-[13px] leading-5 text-[#64748B]">
                Sign in before scanning your table QR to collect points on every
                meal. Redeem 500 points for complimentary desserts or priority
                Friday–Saturday table seating.
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#F1F5F9] pt-4">
              <span className="text-[12px] text-[#64748B]">
                500 pts = Free Signature Dessert
              </span>
              <Button variant="primary" onClick={() => navigate("/reviews")}>
                Join Rewards
              </Button>
            </div>
          </div>

          {/* Card 2 */}
          <div className="flex flex-col justify-between rounded-[10px] border border-[#E2E8F0] bg-white p-5">
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex size-9 items-center justify-center rounded-[8px] bg-[#DBEAFE] text-[#2563EB]">
                  <Tag className="size-4" />
                </span>
                <StatusBadge
                  label="Active This Week"
                  variant="success"
                  showDot={false}
                />
              </div>

              <h3 className="mt-4 text-[16px] font-semibold text-[#0F172A]">
                2x Loyalty Points on Weeknight QR Orders
              </h3>
              <p className="mt-1.5 text-[13px] leading-5 text-[#64748B]">
                Dine with us Monday through Thursday between 5:30 PM and 9:00 PM
                and place your order via Table QR to receive double rewards
                points plus 10% off artisan mocktails.
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#F1F5F9] pt-4">
              <span className="text-[12px] text-[#64748B]">
                Valid Mon – Thu · Dine-in
              </span>
              <Button variant="secondary" onClick={() => navigate("/qr-menu")}>
                Scan Table QR
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Designed for Effortless Dining */}
      <section className="space-y-5">
        <div>
          <h2 className="text-[20px] font-semibold text-[#0F172A]">
            Designed for Effortless Dining
          </h2>
          <p className="mt-1 text-[13px] text-[#64748B]">
            Everything you need before you arrive and while you are at the
            table.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {DINING_HIGHLIGHTS.map((item) => {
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
    </div>
  );
}

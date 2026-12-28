import { useState } from "react";
import {
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  Send,
  X,
} from "lucide-react";
import Button from "../../../components/common/Button";
import InputField from "../../../components/common/InputField";
import Textarea from "../../../components/common/Textarea";
import StatusBadge from "../../../components/common/StatusBadge";

const INITIAL_FORM = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

const OPENING_HOURS = [
  { days: "Monday – Thursday", hours: "11:00 AM – 10:00 PM" },
  { days: "Friday – Saturday", hours: "11:00 AM – 11:30 PM" },
  { days: "Sunday", hours: "12:00 PM – 9:30 PM" },
];

export default function ContactUsPage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  function handleChange(field) {
    return (e) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
    };
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const name = form.name.trim();
    const email = form.email.trim();
    const subject = form.subject.trim();
    const message = form.message.trim();

    if (!name || !email || !subject || !message) {
      setError("Please fill out all required fields marked with *.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const baseUrl = import.meta.env?.VITE_API_BASE_URL;
      if (baseUrl) {
        const res = await fetch(`${baseUrl}/api/contact`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, subject, message }),
        });
        if (!res.ok) {
          throw new Error(`Request failed (${res.status})`);
        }
      } else {
        const existing = JSON.parse(
          localStorage.getItem("dineflow_contact_messages_v1") || "[]",
        );
        existing.unshift({
          id: `msg-${Date.now()}`,
          name,
          email,
          subject,
          message,
          createdAt: new Date().toISOString(),
        });
        localStorage.setItem(
          "dineflow_contact_messages_v1",
          JSON.stringify(existing),
        );
      }

      setForm(INITIAL_FORM);
      setToast(
        "Message sent! Our Homagama host team will reply within a few hours.",
      );
    } catch {
      setError("Could not send your message right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Page Header */}
      <div>
        <h1 className="text-[30px] font-semibold tracking-tight text-[#0F172A]">
          Contact Us
        </h1>
        <p className="mt-1 text-[14px] leading-6 text-[#64748B]">
          Have a question about private group dining, dietary requests, or table
          reservations? Send a message to our Homagama team and we will reply
          within a few hours.
        </p>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        {/* Left: Send Us a Message Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-[10px] border border-[#E2E8F0] bg-white p-6 lg:col-span-7"
        >
          <div>
            <h2 className="text-[18px] font-semibold text-[#0F172A]">
              Send Us a Message
            </h2>
            <p className="mt-1 text-[12px] text-[#64748B]">
              Fields marked with * are required so our host team can follow up
              accurately.
            </p>
          </div>

          {error && (
            <div className="rounded-[6px] border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[13px] text-[#B91C1C]">
              {error}
            </div>
          )}

          <InputField
            label="Name *"
            value={form.name}
            onChange={handleChange("name")}
            placeholder="Kavinda Perera"
          />

          <InputField
            label="Email *"
            type="email"
            value={form.email}
            onChange={handleChange("email")}
            placeholder="kavinda@example.lk"
          />

          <InputField
            label="Subject *"
            value={form.subject}
            onChange={handleChange("subject")}
            placeholder="Private family dinner inquiry for 12 guests"
          />

          <Textarea
            label="Message *"
            rows={5}
            value={form.message}
            onChange={handleChange("message")}
            placeholder="Share your preferred date, guest count, or questions for our kitchen team.."
          />

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F1F5F9] pt-4">
            <span className="text-[12px] text-[#64748B]">
              Typical response time: under 2 hours
            </span>
            <Button type="submit" variant="primary" loading={submitting}>
              <Send className="size-4" />
              <span>Send Message</span>
            </Button>
          </div>
        </form>

        {/* Right: Direct Contact, Opening Hours, Location */}
        <div className="space-y-5 lg:col-span-5">
          {/* Direct Contact */}
          <div className="space-y-4 rounded-[10px] border border-[#E2E8F0] bg-white p-5">
            <h2 className="text-[16px] font-semibold text-[#0F172A]">
              Direct Contact
            </h2>

            <div className="space-y-3.5">
              <div className="flex items-start gap-3">
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-[8px] bg-[#DBEAFE] text-[#2563EB]">
                  <MapPin className="size-4" />
                </span>
                <div>
                  <p className="text-[12px] font-medium text-[#64748B]">
                    Restaurant Address
                  </p>
                  <p className="text-[13px] font-medium text-[#0F172A]">
                    4 Road, Homagama, Colombo
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-[8px] bg-[#DBEAFE] text-[#2563EB]">
                  <Phone className="size-4" />
                </span>
                <div>
                  <p className="text-[12px] font-medium text-[#64748B]">
                    Phone
                  </p>
                  <a
                    href="tel:01112345678"
                    className="text-[13px] font-medium text-[#0F172A] hover:text-[#2563EB]"
                  >
                    011 12345678
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-[8px] bg-[#DBEAFE] text-[#2563EB]">
                  <Mail className="size-4" />
                </span>
                <div>
                  <p className="text-[12px] font-medium text-[#64748B]">
                    Email
                  </p>
                  <a
                    href="mailto:hello@dineflow.lk"
                    className="text-[13px] font-medium text-[#2563EB] hover:underline"
                  >
                    hello@dineflow.lk
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Opening Hours */}
          <div className="space-y-3 rounded-[10px] border border-[#E2E8F0] bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Clock className="size-4 text-[#2563EB]" />
                <h2 className="text-[16px] font-semibold text-[#0F172A]">
                  Opening Hours
                </h2>
              </div>
              <StatusBadge label="Open Now" variant="success" showDot />
            </div>

            <div className="divide-y divide-[#F1F5F9]">
              {OPENING_HOURS.map((slot) => (
                <div
                  key={slot.days}
                  className="flex items-center justify-between gap-3 py-2.5 text-[13px]"
                >
                  <span className="font-medium text-[#334155]">
                    {slot.days}
                  </span>
                  <span className="text-[#64748B]">{slot.hours}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Find Us in Homagama */}
          <div className="space-y-3 rounded-[10px] border border-[#E2E8F0] bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[16px] font-semibold text-[#0F172A]">
                Find Us in Homagama
              </h2>
              <span className="text-[12px] text-[#64748B]">
                Free Guest Parking
              </span>
            </div>

            <div className="overflow-hidden rounded-[8px] border border-[#E2E8F0]">
              <iframe
                title="DineFlow Homagama Map"
                src="https://www.openstreetmap.org/export/embed.html?bbox=79.995%2C6.835%2C80.025%2C6.855&layer=mapnik"
                className="h-44 w-full border-0"
                loading="lazy"
              />
            </div>

            <div className="flex items-center justify-between gap-2 pt-1 text-[12px]">
              <span className="text-[#64748B]">4 Road, Homagama, Colombo</span>
              <a
                href="https://maps.google.com/?q=Homagama,Colombo"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#2563EB] hover:underline"
              >
                <span>Get Directions</span>
                <ExternalLink className="size-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Toast Feedback */}
      {toast && (
        <div className="fixed right-5 bottom-5 z-50 flex items-center gap-3 rounded-[8px] border border-[#BBF7D0] bg-[#DCFCE7] px-4 py-3 text-[13px] font-medium text-[#15803D] shadow-md">
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-[#15803D] hover:opacity-75 cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
}

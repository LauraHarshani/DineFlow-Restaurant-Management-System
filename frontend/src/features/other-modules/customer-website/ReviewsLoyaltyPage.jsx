import { useEffect, useState } from "react";
import { Award, Star, X } from "lucide-react";
import Button from "../../../components/common/Button";
import StatusBadge from "../../../components/common/StatusBadge";
import Textarea from "../../../components/common/Textarea";
import Table from "../../../components/common/Table";
import {
  COMPLETED_ORDERS,
  fetchLoyaltyData,
  redeemReward,
  REWARD_OFFERS,
  submitOrderFeedback,
} from "../../../services/feedbackService";

const RATING_LABELS = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very Good",
  5: "Excellent",
};

function getStatusVariant(status) {
  if (status === "Earned") return "success";
  if (status === "Bonus") return "warning";
  return "neutral";
}

export default function ReviewsLoyaltyPage() {
  const [loyalty, setLoyalty] = useState(null);
  const [loading, setLoading] = useState(true);

  const [selectedOrder, setSelectedOrder] = useState(COMPLETED_ORDERS[0].id);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [toast, setToast] = useState(null);

  useEffect(() => {
    let active = true;
    fetchLoyaltyData()
      .then((data) => {
        if (active) setLoyalty(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleRedeem(reward) {
    try {
      const updated = await redeemReward(reward);
      setLoyalty(updated);
      setToast({
        type: "success",
        message: `Redeemed "${reward.title}" (-${reward.cost} pts).`,
      });
    } catch (err) {
      setToast({
        type: "error",
        message: err.message || "Unable to redeem reward.",
      });
    }
  }

  async function handleSubmitFeedback(e) {
    e.preventDefault();
    if (!comment.trim()) {
      setFormError("Please write a short review before submitting.");
      return;
    }

    setSubmitting(true);
    setFormError("");
    try {
      const updated = await submitOrderFeedback({
        orderId: selectedOrder,
        rating,
        comment: comment.trim(),
      });
      setLoyalty(updated);
      setComment("");
      setToast({
        type: "success",
        message: "Thank you! +50 bonus loyalty points added to your balance.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  const points = loyalty?.points ?? 0;
  const targetPoints = loyalty?.targetPoints ?? 2000;
  const progressPercent = Math.min(
    100,
    Math.round((points / targetPoints) * 100),
  );
  const transactions = loyalty?.transactions ?? [];

  const columns = [
    {
      key: "date",
      label: "DATE",
      render: (row) => (
        <span className="text-[13px] text-[#64748B]">{row.date}</span>
      ),
    },
    {
      key: "activity",
      label: "ACTIVITY",
      render: (row) => (
        <span className="text-[13px] font-medium text-[#0F172A]">
          {row.activity}
        </span>
      ),
    },
    {
      key: "points",
      label: "POINTS",
      render: (row) => (
        <span
          className={`text-[13px] font-semibold ${
            row.points >= 0 ? "text-[#16A34A]" : "text-[#475569]"
          }`}
        >
          {row.points >= 0 ? `+${row.points}` : row.points} pts
        </span>
      ),
    },
    {
      key: "status",
      label: "STATUS",
      render: (row) => (
        <StatusBadge
          label={row.status}
          variant={getStatusVariant(row.status)}
          showDot={false}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6 pb-8">
      {/* Page Header */}
      <div>
        <h1 className="text-[24px] font-semibold text-[#0F172A]">
          Feedback &amp; Loyalty Rewards
        </h1>
        <p className="mt-1 text-[14px] text-[#64748B]">
          Rate your recent dining experience, track your Gold Tier balance, and
          redeem rewards.
        </p>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        {/* Left Column: Loyalty Balance + Redeem Rewards */}
        <div className="space-y-5 lg:col-span-5">
          {/* Available Loyalty Balance */}
          <div className="rounded-[10px] border border-[#E2E8F0] bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-medium text-[#64748B]">
                Available Loyalty Balance
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2.5 py-1 text-[11px] font-semibold text-[#B45309]">
                <Award className="size-3.5" />
                {loyalty?.tier ?? "Gold Tier"}
              </span>
            </div>

            <p className="mt-2 text-[30px] font-semibold tracking-tight text-[#0F172A]">
              {points.toLocaleString()} pts
            </p>

            <div className="mt-4 space-y-1.5">
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-[#64748B]">
                  Progress to Platinum Tier
                </span>
                <span className="font-medium text-[#0F172A]">
                  {points.toLocaleString()} / {targetPoints.toLocaleString()}{" "}
                  pts
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                <div
                  className="h-full rounded-full bg-[#2563EB] transition-all"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* Redeem Rewards */}
          <div className="rounded-[10px] border border-[#E2E8F0] bg-white p-5 space-y-3">
            <h2 className="text-[16px] font-semibold text-[#0F172A]">
              Redeem Rewards
            </h2>

            <div className="space-y-3">
              {REWARD_OFFERS.map((reward) => {
                const canRedeem = points >= reward.cost;
                return (
                  <div
                    key={reward.id}
                    className="flex items-center justify-between gap-3 rounded-[8px] border border-[#E2E8F0] bg-[#F8FAFC] p-3.5"
                  >
                    <div className="min-w-0">
                      <p className="text-[14px] font-medium text-[#0F172A]">
                        {reward.title}
                      </p>
                      <p className="mt-0.5 text-[12px] text-[#64748B]">
                        {reward.subtitle}
                      </p>
                    </div>
                    <Button
                      variant="primary"
                      disabled={!canRedeem}
                      onClick={() => handleRedeem(reward)}
                    >
                      Redeem
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Rate a Completed Order */}
        <form
          onSubmit={handleSubmitFeedback}
          className="space-y-4 rounded-[10px] border border-[#E2E8F0] bg-white p-5 lg:col-span-7"
        >
          <h2 className="text-[16px] font-semibold text-[#0F172A]">
            Rate a Completed Order
          </h2>

          {formError && (
            <div className="rounded-[6px] border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-[13px] text-[#B91C1C]">
              {formError}
            </div>
          )}

          {/* Select Completed Order */}
          <div className="space-y-1.5">
            <label
              htmlFor="completed-order-select"
              className="block text-[13px] font-medium text-[#334155]"
            >
              Select Completed Order
            </label>
            <select
              id="completed-order-select"
              value={selectedOrder}
              onChange={(e) => setSelectedOrder(e.target.value)}
              className="h-[42px] w-full rounded-[6px] border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
            >
              {COMPLETED_ORDERS.map((order) => (
                <option key={order.id} value={order.id}>
                  {order.label}
                </option>
              ))}
            </select>
          </div>

          {/* Overall Dining Rating */}
          <div className="space-y-1.5">
            <span className="block text-[13px] font-medium text-[#334155]">
              Overall Dining Rating
            </span>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => {
                  const active = star <= rating;
                  return (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`Rate ${star} out of 5`}
                      className="p-0.5 cursor-pointer"
                    >
                      <Star
                        className={`size-5 ${
                          active
                            ? "fill-[#D97706] text-[#D97706]"
                            : "text-[#CBD5E1]"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
              <span className="text-[13px] font-medium text-[#334155]">
                {rating} / 5 — {RATING_LABELS[rating]}
              </span>
            </div>
          </div>

          {/* Written Feedback */}
          <Textarea
            label="Written Feedback"
            rows={4}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="The Truffle Mushroom Risotto arrived piping hot at Table #04 and the live QR order tracker was super accurate."
          />

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-[12px] text-[#64748B]">
              Earn +50 bonus points for submitting verified feedback.
            </span>
            <Button type="submit" variant="primary" loading={submitting}>
              Submit Feedback
            </Button>
          </div>
        </form>
      </div>

      {/* Loyalty Transaction History */}
      <div className="space-y-3 rounded-[10px] border border-[#E2E8F0] bg-white p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[16px] font-semibold text-[#0F172A]">
            Loyalty Transaction History
          </h2>
          <span className="text-[12px] text-[#64748B]">
            Last {transactions.length} transactions
          </span>
        </div>

        <Table
          columns={columns}
          data={transactions}
          rowKey="id"
          loading={loading}
          emptyTitle="No loyalty transactions yet"
          emptyDescription="Place an order or submit feedback to start earning points."
        />
      </div>

      {/* Toast Feedback */}
      {toast && (
        <div
          className={`fixed right-5 bottom-5 z-50 flex items-center gap-3 rounded-[8px] border px-4 py-3 text-[13px] font-medium shadow-md ${
            toast.type === "error"
              ? "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]"
              : "border-[#BBF7D0] bg-[#DCFCE7] text-[#15803D]"
          }`}
        >
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="hover:opacity-75 cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
}

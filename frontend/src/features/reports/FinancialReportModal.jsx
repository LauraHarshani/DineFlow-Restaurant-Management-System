import {
  ArrowLeft,
  FileSpreadsheet,
  FileText,
  Trash2,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';
import { formatLkr } from './reportsMockData';

/**
 * Detailed breakdown modal for a single financial ledger report entry.
 */
export default function FinancialReportModal({
  isOpen,
  report,
  onClose,
  onExportExcel,
  onExportPdf,
}) {
  if (!isOpen || !report) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="financial-breakdown-modal-title"
    >
      <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-[12px] border border-divider bg-white p-6 shadow-xl">
        {/* Top Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-divider pb-5 md:flex-row md:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge
                label="Daily Sales Report"
                variant="info"
                showDot={false}
              />
              <StatusBadge
                label="Verified Ledger"
                variant="success"
                showDot={false}
              />
            </div>
            <h3
              id="financial-breakdown-modal-title"
              className="mt-2.5 text-[20px] font-semibold text-slate-900"
            >
              Financial Report Breakdown — {report.shortDate}
            </h3>
            <p className="mt-1 text-[13px] text-muted">
              Revenue, order types, payment methods, inventory usage/wastage, and estimated profit
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              icon={<FileText />}
              onClick={() => onExportPdf(report)}
            >
              Export PDF
            </Button>
            <Button
              type="button"
              variant="secondary"
              icon={<FileSpreadsheet />}
              onClick={() => onExportExcel(report)}
            >
              Export Excel
            </Button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-10 w-10 items-center justify-center rounded-[6px] border border-divider text-muted hover:bg-slate-50"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Row 1: 3 KPI Summary Cards */}
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-[10px] border border-divider bg-slate-50/40 p-4">
            <div className="flex items-center justify-between">
              <p className="text-[12px] font-medium text-muted">Total Revenue</p>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-light text-primary">
                <Wallet className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-[22px] font-semibold text-slate-900">
              {formatLkr(report.revenue)}
            </p>
            <p className="mt-1 text-[12px] text-muted">
              {report.completedOrders} completed orders
            </p>
          </div>

          <div className="rounded-[10px] border border-divider bg-slate-50/40 p-4">
            <div className="flex items-center justify-between">
              <p className="text-[12px] font-medium text-muted">
                Costs &amp; Inventory Wastage
              </p>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FEF3C7] text-[#B45309]">
                <Trash2 className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-[22px] font-semibold text-slate-900">
              {formatLkr(report.costsWastage)}
            </p>
            <p className="mt-1 text-[12px] text-muted">
              Includes {formatLkr(report.wastageOnly)} wastage
            </p>
          </div>

          <div className="rounded-[10px] border border-divider bg-slate-50/40 p-4">
            <div className="flex items-center justify-between">
              <p className="text-[12px] font-medium text-muted">Estimated Profit</p>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#DCFCE7] text-[#15803D]">
                <TrendingUp className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-[22px] font-semibold text-[#15803D]">
              {formatLkr(report.estimatedProfit)}
            </p>
            <p className="mt-1 text-[12px] text-muted">{report.profitMargin}</p>
          </div>
        </div>

        {/* Row 2: 3 Breakdown Cards */}
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Order-Type Breakdown */}
          <div className="rounded-[10px] border border-divider bg-white p-4">
            <h4 className="text-[14px] font-semibold text-slate-900">
              Order-Type Breakdown
            </h4>
            <div className="mt-4 space-y-3.5">
              {report.orderTypeBreakdown.map((item) => (
                <div key={item.label}>
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="text-body-text">{item.label}</span>
                    <span className="font-semibold text-slate-900">
                      {item.percent}% • {formatLkr(item.amount)}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${item.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Payment-Method Split */}
          <div className="rounded-[10px] border border-divider bg-white p-4">
            <h4 className="text-[14px] font-semibold text-slate-900">
              Payment-Method Split
            </h4>
            <div className="mt-4 space-y-3.5">
              {report.paymentMethodSplit.map((item) => (
                <div key={item.label}>
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="text-body-text">{item.label}</span>
                    <span className="font-semibold text-slate-900">
                      {item.percent}% • {formatLkr(item.amount)}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${item.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Selling Items */}
          <div className="rounded-[10px] border border-divider bg-white p-4">
            <div className="flex items-center justify-between">
              <h4 className="text-[14px] font-semibold text-slate-900">
                Top Selling Items
              </h4>
              <span className="text-[11px] font-medium text-primary">
                {report.badgeDate}
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {report.topSellingItems.map((item) => (
                <div
                  key={item.name}
                  className="flex items-start justify-between gap-2 text-[12px]"
                >
                  <div className="leading-tight">
                    <p className="font-semibold text-slate-900">{item.name}</p>
                    <p className="mt-0.5 text-[11px] text-muted">
                      {item.sold} sold
                    </p>
                  </div>
                  <span className="shrink-0 font-semibold text-slate-900">
                    {formatLkr(item.revenue)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-divider pt-4 sm:flex-row">
          <p className="text-[12px] text-muted">{report.generatedAt}</p>
          <Button
            type="button"
            variant="secondary"
            icon={<ArrowLeft />}
            onClick={onClose}
          >
            Back to Reports
          </Button>
        </div>
      </div>
    </div>
  );
}
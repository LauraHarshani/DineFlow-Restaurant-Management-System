import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  Receipt,
  Trash2,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import Button from '../../components/common/Button';
import SearchBar from '../../components/common/SearchBar';
import StatusBadge from '../../components/common/StatusBadge';
import Table from '../../components/common/Table';
import FinancialReportModal from './FinancialReportModal';
import {
  FINANCIAL_LEDGER_ROWS,
  PERIOD_REPORT_DATA,
  REPORT_PERIODS,
  formatLkr,
} from './reportsMockData';

const PAGE_SIZE = 25;

const PERIOD_DEFAULT_DATES = {
  Daily: { startDate: '2026-12-07', endDate: '2026-12-07' },
  Weekly: { startDate: '2026-12-01', endDate: '2026-12-07' },
  Monthly: { startDate: '2026-12-01', endDate: '2026-12-31' },
  Yearly: { startDate: '2026-01-01', endDate: '2026-12-31' },
};

export default function SalesReportsPage() {
  const [activePeriod, setActivePeriod] = useState('Weekly');
  const [dateRange, setDateRange] = useState(PERIOD_DEFAULT_DATES.Weekly);
  const [ledgerFilter, setLedgerFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedReport, setSelectedReport] = useState(null);
  const [exportBanner, setExportBanner] = useState('');

  const periodData = PERIOD_REPORT_DATA[activePeriod];

  useEffect(() => {
    setDateRange(PERIOD_DEFAULT_DATES[activePeriod]);
  }, [activePeriod]);

  const filteredLedger = useMemo(() => {
    const query = ledgerFilter.trim().toLowerCase();
    if (!query) return FINANCIAL_LEDGER_ROWS;
    return FINANCIAL_LEDGER_ROWS.filter(
      (row) =>
        row.periodDate.toLowerCase().includes(query) ||
        row.orderType.toLowerCase().includes(query) ||
        row.paymentMethod.toLowerCase().includes(query)
    );
  }, [ledgerFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredLedger.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedLedger = filteredLedger.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  // Excel-compatible CSV export
  const handleExportExcel = (singleReport = null) => {
    const rowsToExport = singleReport ? [singleReport] : filteredLedger;
    const headers = [
      'Report ID',
      'Period / Date',
      'Order Type',
      'Payment Method',
      'Revenue (LKR)',
      'Costs & Wastage (LKR)',
      'Estimated Profit (LKR)',
    ];
    const rows = rowsToExport.map((row) => [
      row.id,
      `"${row.periodDate}"`,
      row.orderType,
      `"${row.paymentMethod}"`,
      row.revenue,
      row.costsWastage,
      row.estimatedProfit,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const fileName = singleReport
      ? `dineflow-report-${singleReport.id}.csv`
      : `dineflow-${activePeriod.toLowerCase()}-sales-report.csv`;
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
    setExportBanner(`Excel report exported successfully (${fileName}).`);
  };

  // Printable PDF report export
  const handleExportPdf = (singleReport = null) => {
    const rangeLabel = `${dateRange.startDate} to ${dateRange.endDate}`;
    const title = singleReport
      ? `DineFlow Financial Report Breakdown — ${singleReport.shortDate}`
      : `DineFlow ${activePeriod} Sales & Financial Report (${rangeLabel})`;
    const rowsHtml = (singleReport ? [singleReport] : filteredLedger)
      .map(
        (r) => `
          <tr>
            <td>${r.periodDate}</td>
            <td>${r.orderType}</td>
            <td>${r.paymentMethod}</td>
            <td>${formatLkr(r.revenue)}</td>
            <td>${formatLkr(r.costsWastage)}</td>
            <td>${formatLkr(r.estimatedProfit)}</td>
          </tr>
        `
      )
      .join('');

    const printWindow = window.open('', '_blank', 'width=960,height=700');
    if (!printWindow) {
      window.print();
      setExportBanner(`PDF report prepared for ${title}.`);
      return;
    }

    printWindow.document.write(`
      <html>
        <head>
          <title>${title}</title>
          <style>
            body { font-family: Inter, Arial, sans-serif; padding: 32px; color: #0f172a; }
            h1 { font-size: 20px; margin-bottom: 4px; }
            p { color: #64748b; font-size: 13px; margin-top: 0; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 13px; }
            th, td { border: 1px solid #e2e8f0; padding: 10px 12px; text-align: left; }
            th { background: #f8fafc; font-weight: 600; }
          </style>
        </head>
        <body>
          <h1>${title}</h1>
          <p>Total Revenue: ${formatLkr(singleReport ? singleReport.revenue : periodData.revenue)} | Estimated Profit: ${formatLkr(singleReport ? singleReport.estimatedProfit : periodData.profit)}</p>
          <table>
            <thead>
              <tr>
                <th>Period / Date</th>
                <th>Order Type</th>
                <th>Payment Method</th>
                <th>Revenue</th>
                <th>Costs / Wastage</th>
                <th>Estimated Profit</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    setExportBanner(`PDF report exported successfully for ${title}.`);
  };

  const ledgerColumns = [
    {
      key: 'periodDate',
      label: 'Period / Date',
      render: (row) => (
        <span className="font-semibold text-slate-900">{row.periodDate}</span>
      ),
    },
    {
      key: 'orderType',
      label: 'Order Type',
      render: (row) => {
        const variantMap = {
          'Dine-in': 'info',
          Takeaway: 'success',
          Delivery: 'warning',
        };
        return (
          <StatusBadge
            label={row.orderType}
            variant={variantMap[row.orderType] || 'neutral'}
            showDot={false}
          />
        );
      },
    },
    {
      key: 'paymentMethod',
      label: 'Payment Method',
    },
    {
      key: 'revenue',
      label: 'Revenue',
      align: 'right',
      render: (row) => (
        <span className="font-semibold text-slate-900">
          {formatLkr(row.revenue)}
        </span>
      ),
    },
    {
      key: 'costsWastage',
      label: 'Costs / Wastage',
      align: 'right',
      render: (row) => (
        <span className="text-muted">{formatLkr(row.costsWastage)}</span>
      ),
    },
    {
      key: 'estimatedProfit',
      label: 'Estimated Profit',
      align: 'right',
      render: (row) => (
        <span className="font-semibold text-[#15803D]">
          {formatLkr(row.estimatedProfit)}
        </span>
      ),
    },
    {
      key: 'action',
      label: 'Action',
      align: 'right',
      render: (row) => (
        <button
          type="button"
          onClick={() => setSelectedReport(row)}
          className="text-[13px] font-medium text-primary hover:underline"
        >
          View
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Export Success Notification Banner */}
      {exportBanner && (
        <div className="flex items-center justify-between gap-3 rounded-[10px] border border-[#BBF7D0] bg-[#DCFCE7] px-4 py-3 text-[13px] font-medium text-[#15803D]">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{exportBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setExportBanner('')}
            className="rounded p-1 hover:bg-[#BBF7D0]/60"
            aria-label="Dismiss export notification"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <h2 className="text-[22px] font-semibold text-slate-900">
            Sales and Financial Reporting
          </h2>
          <p className="mt-1 text-[13px] text-muted">
            Daily, weekly, monthly, and yearly sales, revenue, profit estimation, and report exports
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="secondary"
            icon={<FileSpreadsheet />}
            onClick={() => handleExportExcel()}
          >
            Export Excel
          </Button>
          <Button
            type="button"
            variant="primary"
            icon={<FileText />}
            onClick={() => handleExportPdf()}
          >
            Export PDF
          </Button>
        </div>
      </div>

      {/* Period Filter Bar */}
      <div className="flex flex-col justify-between gap-3 rounded-[10px] border border-divider bg-white p-3.5 sm:flex-row sm:items-center">
        <div
          className="inline-flex w-fit items-center gap-1 rounded-[8px] border border-divider bg-slate-50 p-1"
          role="tablist"
          aria-label="Report period selector"
        >
          {REPORT_PERIODS.map((period) => {
            const isActive = activePeriod === period;
            return (
              <button
                key={period}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActivePeriod(period)}
                className={`rounded-[6px] px-4 py-1.5 text-[13px] font-medium transition-colors ${
                  isActive
                    ? 'bg-primary text-white shadow-xs'
                    : 'text-body-text hover:text-slate-900'
                }`}
              >
                {period}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[13px]">
          <span className="text-muted">Date Range:</span>
          <input
            type="date"
            value={dateRange.startDate}
            onChange={(e) =>
              setDateRange((prev) => ({ ...prev, startDate: e.target.value }))
            }
            className="h-9 rounded-[6px] border border-input-border bg-white px-2.5 text-[12px] font-medium text-slate-800 focus:border-primary focus:outline-none"
            aria-label="Report start date"
          />
          <span className="text-muted">–</span>
          <input
            type="date"
            min={dateRange.startDate}
            value={dateRange.endDate}
            onChange={(e) =>
              setDateRange((prev) => ({ ...prev, endDate: e.target.value }))
            }
            className="h-9 rounded-[6px] border border-input-border bg-white px-2.5 text-[12px] font-medium text-slate-800 focus:border-primary focus:outline-none"
            aria-label="Report end date"
          />
        </div>
      </div>

      {/* Row 1: 4 Financial KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-[10px] border border-divider bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-medium text-muted">Total Revenue</p>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-light text-primary">
              <Wallet className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-4 text-[22px] font-semibold text-slate-900">
            {formatLkr(periodData.revenue)}
          </p>
          <div className="mt-2 flex items-center gap-2">
            <StatusBadge
              label={periodData.revenueChange}
              variant="success"
              icon={<TrendingUp />}
            />
            <span className="text-[12px] text-muted">
              {periodData.revenueCompareText}
            </span>
          </div>
        </div>

        <div className="rounded-[10px] border border-divider bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-medium text-muted">Estimated Profit</p>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#DCFCE7] text-[#15803D]">
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-4 text-[22px] font-semibold text-slate-900">
            {formatLkr(periodData.profit)}
          </p>
          <div className="mt-2 flex items-center gap-2">
            <StatusBadge
              label={periodData.profitMargin}
              variant="success"
              showDot={false}
            />
            <span className="text-[12px] text-muted">Sales less costs</span>
          </div>
        </div>

        <div className="rounded-[10px] border border-divider bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-medium text-muted">
              Orders &amp; Payments
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-light text-primary">
              <Receipt className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 space-y-2 text-[12px]">
            <div>
              <p className="text-muted">Order Mix</p>
              <p className="mt-0.5 font-semibold text-slate-900">
                {periodData.orderMix}
              </p>
            </div>
            <div>
              <p className="text-muted">Payments</p>
              <p className="mt-0.5 font-semibold text-slate-900">
                {periodData.paymentMix}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-[10px] border border-divider bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-medium text-muted">
              Inventory &amp; Wastage
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FEF3C7] text-[#B45309]">
              <Trash2 className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-4 text-[22px] font-semibold text-slate-900">
            {formatLkr(periodData.inventoryCost)}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <StatusBadge
              label={`Wastage: ${formatLkr(periodData.wastageAmount)}`}
              variant="error"
              showDot={false}
            />
            <span className="text-[12px] text-muted">
              {periodData.wastagePercent}
            </span>
          </div>
        </div>
      </div>

      {/* Row 2: Sales Comparison Chart + Most Popular Menu Items & Payment Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: Sales Comparison Grouped Bar Chart */}
        <div className="rounded-[10px] border border-divider bg-white p-6 lg:col-span-2">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <div>
              <h3 className="text-[16px] font-semibold text-slate-900">
                Sales Comparison Chart
              </h3>
              <p className="mt-0.5 text-[13px] text-muted">
                {periodData.chartSubtitle}
              </p>
            </div>

            <div className="flex items-center gap-4 text-[12px] font-medium text-body-text">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-[3px] bg-primary" />
                {periodData.legendCurrent}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-[3px] bg-[#DBEAFE]" />
                {periodData.legendPrevious}
              </span>
            </div>
          </div>

          {/* Chart Body */}
          <div className="mt-8 flex gap-4">
            {/* Y-Axis Labels */}
            <div className="flex h-56 flex-col justify-between pb-6 text-right text-[11px] text-muted">
              {periodData.chartTicks.map((tick) => (
                <span key={tick}>{tick}</span>
              ))}
            </div>

            {/* Bars Area */}
            <div className="relative flex flex-1 flex-col">
              {/* Horizontal Grid Lines */}
              <div className="pointer-events-none absolute inset-x-0 top-0 bottom-6 flex flex-col justify-between">
                {periodData.chartTicks.map((tick) => (
                  <div key={tick} className="w-full border-t border-slate-100" />
                ))}
              </div>

              {/* Grouped Bars */}
              <div className="relative z-10 flex h-56 items-end justify-around gap-2 pb-6">
                {periodData.chartData.map((bar) => {
                  const prevPct = Math.min(
                    100,
                    Math.round((bar.previous / periodData.chartMax) * 100)
                  );
                  const currPct = Math.min(
                    100,
                    Math.round((bar.current / periodData.chartMax) * 100)
                  );
                  return (
                    <div
                      key={bar.label}
                      className="flex h-full flex-1 flex-col items-center justify-end"
                    >
                      <div className="flex h-full w-full max-w-[54px] items-end justify-center gap-1.5">
                        <div
                          className="w-5 rounded-t-[4px] bg-[#DBEAFE] transition-all duration-300"
                          style={{ height: `${prevPct}%` }}
                          title={`${periodData.legendPrevious} (${bar.label}): ${formatLkr(bar.previous)}`}
                        />
                        <div
                          className="w-5 rounded-t-[4px] bg-primary transition-all duration-300 hover:bg-primary-hover"
                          style={{ height: `${currPct}%` }}
                          title={`${periodData.legendCurrent} (${bar.label}): ${formatLkr(bar.current)}`}
                        />
                      </div>
                      <span className="mt-2 text-[11px] font-medium text-muted">
                        {bar.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Most Popular Menu Items & Payment Method Split */}
        <div className="flex flex-col justify-between rounded-[10px] border border-divider bg-white p-6">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-semibold text-slate-900">
                Most Popular Menu Items
              </h3>
              <span className="text-[12px] font-medium text-primary">Top 4</span>
            </div>

            <div className="mt-4 space-y-3.5">
              {periodData.topItems.map((item) => (
                <div
                  key={item.name}
                  className="flex items-start justify-between gap-3"
                >
                  <div className="leading-tight">
                    <p className="text-[13px] font-semibold text-slate-900">
                      {item.name}
                    </p>
                    <p className="mt-0.5 text-[12px] text-muted">
                      {item.orders.toLocaleString('en-US')} orders
                    </p>
                  </div>
                  <span className="shrink-0 text-[13px] font-semibold text-slate-900">
                    {formatLkr(item.revenue)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 border-t border-divider pt-5">
            <h4 className="text-[13px] font-semibold text-slate-900">
              Payment Method Split
            </h4>
            <div className="mt-3.5 space-y-3">
              {periodData.paymentSplit.map((pm) => (
                <div key={pm.label}>
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="text-body-text">{pm.label}</span>
                    <span className="font-semibold text-slate-900">
                      {pm.percent}% ({formatLkr(pm.amount)})
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${pm.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Detailed Financial Ledger Table */}
      <div className="rounded-[10px] border border-divider bg-white p-6">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-[16px] font-semibold text-slate-900">
              Detailed Financial Ledger
            </h3>
            <p className="mt-0.5 text-[13px] text-muted">
              Daily revenue, order channels, payment methods, inventory costs, and estimated profit
            </p>
          </div>

          <div className="w-full sm:w-64">
            <SearchBar
              value={ledgerFilter}
              onChange={(val) => {
                setLedgerFilter(val);
                setCurrentPage(1);
              }}
              placeholder="Filter by date or channel..."
              label="Filter financial ledger"
            />
          </div>
        </div>

        <Table
          columns={ledgerColumns}
          data={paginatedLedger}
          rowKey="id"
          emptyVariant="no-results"
          emptyTitle="No matching financial records"
          emptyDescription="Try searching with a different date, order type, or payment method."
        />

        <div className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row">
          <p className="text-[12px] text-muted">
            Showing {paginatedLedger.length ? (safePage - 1) * PAGE_SIZE + 1 : 0} to{' '}
            {(safePage - 1) * PAGE_SIZE + paginatedLedger.length} of{' '}
            {filteredLedger.length} financial records
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <Button
              type="button"
              variant="primary"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      </div>

      {/* Financial Report Breakdown Modal */}
      <FinancialReportModal
        isOpen={Boolean(selectedReport)}
        report={selectedReport}
        onClose={() => setSelectedReport(null)}
        onExportExcel={(rpt) => handleExportExcel(rpt)}
        onExportPdf={(rpt) => handleExportPdf(rpt)}
      />
    </div>
  );
}
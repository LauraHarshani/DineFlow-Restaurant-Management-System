import { useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Briefcase,
  IdCard,
} from 'lucide-react';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';
import Table from '../../components/common/Table';
import {
  INITIAL_ATTENDANCE_RECORDS,
  STAFF_MONTHLY_HISTORY,
} from './attendanceMockData';

const PAGE_SIZE = 25;

export default function StaffAttendanceProfilePage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const staffRecord =
    location.state?.record ||
    INITIAL_ATTENDANCE_RECORDS.find((r) => r.employeeId === id) ||
    INITIAL_ATTENDANCE_RECORDS[1];

  const [selectedMonth, setSelectedMonth] = useState('December 2026');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [currentPage, setCurrentPage] = useState(1);

  const filteredHistory = useMemo(() => {
    if (statusFilter === 'All Status') return STAFF_MONTHLY_HISTORY;
    return STAFF_MONTHLY_HISTORY.filter((row) => row.status === statusFilter);
  }, [statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredHistory.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedHistory = filteredHistory.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const handleExportStaffReport = () => {
    const headers = ['Date', 'Check-In', 'Check-Out', 'Working Hours', 'Status', 'Remarks'];
    const rows = filteredHistory.map((h) => [
      `"${h.date}"`,
      h.checkIn,
      h.checkOut,
      h.hours,
      h.status,
      `"${h.remarks}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `attendance-${staffRecord.employeeId}-${selectedMonth.replace(' ', '-')}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const columns = [
    {
      key: 'date',
      label: 'Date',
      render: (row) => (
        <span className="font-medium text-slate-900">{row.date}</span>
      ),
    },
    {
      key: 'checkIn',
      label: 'Check-In Time',
      render: (row) => (
        <span
          className={
            row.status === 'Late' ? 'font-medium text-[#B45309]' : 'text-body-text'
          }
        >
          {row.checkIn}
        </span>
      ),
    },
    {
      key: 'checkOut',
      label: 'Check-Out Time',
    },
    {
      key: 'hours',
      label: 'Working Hours',
      render: (row) => (
        <span className="font-semibold text-slate-900">{row.hours}</span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => {
        const variantMap = {
          Present: 'success',
          Late: 'warning',
          'On Leave': 'info',
          Absent: 'error',
        };
        return (
          <StatusBadge
            label={row.status}
            variant={variantMap[row.status] || 'neutral'}
          />
        );
      },
    },
    {
      key: 'remarks',
      label: 'Remarks',
      render: (row) => <span className="text-muted">{row.remarks}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Staff Header Card */}
      <div className="flex flex-col justify-between gap-4 rounded-[10px] border border-divider bg-white p-6 lg:flex-row lg:items-center">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary-light text-[18px] font-semibold text-primary">
            {staffRecord.initials}
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[20px] font-semibold text-slate-900">
                {staffRecord.name}
              </h2>
              <StatusBadge label="Active" variant="success" />
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-4 text-[12px] text-muted">
              <span className="inline-flex items-center gap-1">
                <IdCard className="h-3.5 w-3.5" />
                {staffRecord.employeeId}
              </span>
              <span className="inline-flex items-center gap-1">
                <Briefcase className="h-3.5 w-3.5" />
                {staffRecord.role}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {staffRecord.shift}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="secondary"
            icon={<ArrowLeft />}
            onClick={() => navigate('/attendance')}
          >
            Back
          </Button>
          <Button
            type="button"
            variant="primary"
            icon={<FileText />}
            onClick={handleExportStaffReport}
          >
            Generate Attendance Report
          </Button>
        </div>
      </div>

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-[10px] border border-divider bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-medium text-muted">
              Total Working Hours
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-light text-primary">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <p className="text-[20px] font-semibold text-primary">158.4 hrs</p>
            <StatusBadge label="+2.4h OT" variant="info" showDot={false} />
          </div>
        </div>

        <div className="rounded-[10px] border border-divider bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-medium text-muted">
              Recorded Days / Check-Ins
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#DCFCE7] text-[#15803D]">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <p className="text-[20px] font-semibold text-slate-900">20 Days</p>
            <StatusBadge label="87% Rate" variant="success" showDot={false} />
          </div>
        </div>

        <div className="rounded-[10px] border border-divider bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-medium text-muted">
              Late / Irregular Logs
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FEF3C7] text-[#B45309]">
              <AlertCircle className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <p className="text-[20px] font-semibold text-slate-900">2 Logs</p>
            <StatusBadge label="> 15m Grace" variant="warning" showDot={false} />
          </div>
        </div>

        <div className="rounded-[10px] border border-divider bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-medium text-muted">
              Leave Days Recorded
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-light text-primary">
              <Calendar className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <p className="text-[20px] font-semibold text-slate-900">1 Day</p>
            <StatusBadge label="Annual Leave" variant="neutral" showDot={false} />
          </div>
        </div>
      </div>

      {/* Attendance & Working Hours History Table */}
      <div className="rounded-[10px] border border-divider bg-white p-6">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-[16px] font-semibold text-slate-900">
              Employee Attendance &amp; Working Hours History
            </h3>
            <p className="mt-0.5 text-[13px] text-muted">
              Daily clock-in/out records and calculated hours for {selectedMonth}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="h-10 rounded-[6px] border border-input-border bg-white px-3 text-[13px] text-body-text focus:border-primary focus:outline-none"
            >
              <option value="December 2026">December 2026</option>
              <option value="November 2026">November 2026</option>
              <option value="October 2026">October 2026</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="h-10 rounded-[6px] border border-input-border bg-white px-3 text-[13px] text-body-text focus:border-primary focus:outline-none"
            >
              <option value="All Status">All Status</option>
              <option value="Present">Present</option>
              <option value="Late">Late</option>
              <option value="On Leave">On Leave</option>
              <option value="Absent">Absent</option>
            </select>
          </div>
        </div>

        <Table
          columns={columns}
          data={paginatedHistory}
          rowKey="id"
          emptyVariant="no-results"
          emptyTitle="No attendance logs found"
          emptyDescription="No records match the selected status filter."
        />

        <div className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row">
          <p className="text-[12px] text-muted">
            Showing {paginatedHistory.length ? (safePage - 1) * PAGE_SIZE + 1 : 0} to{' '}
            {(safePage - 1) * PAGE_SIZE + paginatedHistory.length} of{' '}
            {filteredHistory.length} attendance records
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
    </div>
  );
}
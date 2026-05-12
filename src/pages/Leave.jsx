import { useMemo, useState } from "react";
import {
  ArrowDownUp,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Eye,
  Filter,
  Info,
  Plus,
  Timer,
  X,
} from "lucide-react";
import SearchInput from "../components/common/SearchInput";
import Select from "../components/common/Select";
import { createPortal } from "react-dom";

const leaveBalances = [
  {
    title: "Annual Leave",
    available: "14",
    total: "18",
    note: "13.5 after pending",
    max: "Max 1.50 days/month",
    used: "4",
    percent: 78,
  },
  {
    title: "Paid Cum personal",
    available: "12",
    total: "12",
    max: "Max 6.00 days/month",
    used: "0",
    percent: 100,
  },
];

const leaveRequests = [
  {
    srNo: 1,
    type: "Half Day Leave",
    category: "Annual Leave",
    start: "10/04/2026",
    end: "10/04/2026",
    duration: "0.5 days",
    status: "Approved",
    reason: "Personal emergency, need leave for family function.",
  },
  {
    srNo: 2,
    type: "Half Day Leave",
    category: "Annual Leave",
    start: "08/04/2026",
    end: "08/04/2026",
    duration: "0.5 days",
    status: "Approved",
    reason: "Medical appointment.",
  },
  {
    srNo: 3,
    type: "Full Day Leave",
    category: "Annual Leave",
    start: "28/03/2026",
    end: "28/03/2026",
    duration: "1.00 days",
    status: "Approved",
    reason: "Family function.",
  },
  {
    srNo: 4,
    type: "Half Day Leave",
    category: "Annual Leave",
    start: "16/02/2026",
    end: "16/02/2026",
    duration: "0.5 days",
    status: "Pending",
    reason: "Personal work.",
  },
];

const statusStyle = {
  Approved: {
    base: "bg-green-50 text-green-700 ring-1 ring-green-200",
    hover: "hover:bg-green-100",
  },
  Pending: {
    base: "bg-yellow-50 text-yellow-700 ring-1 ring-yellow-200",
    hover: "hover:bg-yellow-100",
  },
};

function BalanceCard({ title, available, total, note, max, used, percent }) {
  return (
    <div className="flex flex-col rounded-xl border border-slate-100 border-l-4 border-l-[#00b4d8] bg-gradient-to-r from-[#00b4d8]/10 via-[#00b4d8]/5 to-white p-4 shadow-sm hover:shadow-md transition-shadow h-full">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Timer size={14} className="text-[#00b4d8]" />
          <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
        </div>
        <Info size={14} className="text-slate-400" />
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-3xl font-bold text-slate-900">{available}</span>
        <span className="text-sm text-slate-500">of {total}</span>
      </div>
      <p className="mt-1 text-xs text-amber-600 h-4">{note || ""}</p>
      <p className="mt-1 text-xs text-[#00b4d8] font-medium">{max}</p>
      <div className="mt-auto pt-4">
        <div className="flex justify-between text-xs mb-1.5">
          <span className="text-slate-500 font-medium">Used: {used}</span>
          <span className="text-slate-500 font-medium">
            {percent}% available
          </span>
        </div>
        <div className="h-1 w-full rounded-full bg-[#00b4d8]/15 overflow-hidden">
          <div
            className="h-1 rounded-full bg-[#00b4d8] transition-all duration-500"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
    </div>
  );
}

export default function Leave() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [leaveMode, setLeaveMode] = useState("Full Day");
  const [leaveType, setLeaveType] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [singleDate, setSingleDate] = useState("");
  const [halfPeriod, setHalfPeriod] = useState("Morning (First Half)");
  const [timingType, setTimingType] = useState("");
  const [duration, setDuration] = useState("");
  const [reason, setReason] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [sortCol, setSortCol] = useState(null);
  const [sortDir, setSortDir] = useState("asc");
  const [categoryFilter, setCategoryFilter] = useState(null);

  const leaveDuration = useMemo(() => {
    if (!startDate || !endDate) return 0;
    const s = new Date(startDate),
      e = new Date(endDate);
    if (isNaN(s) || isNaN(e) || e < s) return 0;
    return Math.floor((e - s) / 86400000) + 1;
  }, [endDate, startDate]);

  const handleSort = (col) => {
    if (sortCol === col) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortCol(col);
      setSortDir("asc");
    }
    setPage(1);
  };

  const filteredRequests = useMemo(() => {
    let rows = leaveRequests.filter(
      (req) =>
        (req.type.toLowerCase().includes(query.toLowerCase()) ||
          req.category.toLowerCase().includes(query.toLowerCase())) &&
        (!categoryFilter || req.category === categoryFilter),
    );
    if (sortCol) {
      rows = [...rows].sort((a, b) => {
        const av = a[sortCol] ?? "",
          bv = b[sortCol] ?? "";
        return sortDir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
      });
    }
    return rows;
  }, [query, sortCol, sortDir, categoryFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredRequests.length / rowsPerPage),
  );
  const paginatedRequests = filteredRequests.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage,
  );

  const renderThBtn = (col, label) => (
    <button
      onClick={() => handleSort(col)}
      className="flex items-center gap-1 font-semibold text-slate-600 focus:outline-none"
    >
      {label}
      <ArrowDownUp
        size={13}
        className={sortCol === col ? "text-[#00b4d8]" : "text-slate-400"}
      />
    </button>
  );

  return (
    <div className="space-y-4 pb-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Leave Requests</h1>
      </div>

      {/* Leave Balances */}
      <div>
        <h2 className="mb-4 text-lg font-semibold text-slate-800">
          Leave Balances
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {leaveBalances.map((b, i) => (
            <BalanceCard key={i} {...b} />
          ))}
        </div>
      </div>

      {/* Table */}
      <div>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <SearchInput
              value={query}
              onChange={(value) => {
                setQuery(value);
                setPage(1);
              }}
              placeholder="Search leave requests..."
              className="max-w-xs"
              inputClassName="text-sm text-slate-700 placeholder:text-slate-500"
            />
            {categoryFilter && (
              <button
                onClick={() => setCategoryFilter(null)}
                className="flex items-center gap-1 rounded-lg bg-[#00b4d8]/10 px-2 py-1 text-xs font-semibold text-[#00b4d8] hover:bg-[#00b4d8]/20 transition-colors"
              >
                {categoryFilter} <X size={11} />
              </button>
            )}
          </div>
          <div className="flex gap-2">
            <button className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white transition hover:bg-slate-50">
              <Filter size={15} className="text-slate-600" />
            </button>
            <button
              onClick={() => {
                setIsModalOpen(true);
                setLeaveMode("Full Day");
              }}
              className="flex h-9 items-center gap-1.5 rounded-lg bg-[#00b4d8] px-4 text-xs font-semibold text-white transition hover:bg-[#0077b6]"
            >
              <Plus size={15} /> Request Leave
            </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr className="border-b border-slate-100">
                <th className="w-10 px-4 py-2.5 text-left">
                  {renderThBtn("srNo", "Sr")}
                </th>
                <th className="w-28 px-4 py-2.5 text-left">
                  {renderThBtn("type", "Request Type")}
                </th>
                <th className="w-28 px-4 py-2.5 text-left">
                  {renderThBtn("category", "Category")}
                </th>
                <th className="w-24 px-4 py-2.5 text-left">
                  {renderThBtn("start", "Start Date")}
                </th>
                <th className="w-24 px-4 py-2.5 text-left">
                  {renderThBtn("end", "End Date")}
                </th>
                <th className="w-20 px-4 py-2.5 text-left font-semibold text-slate-600">
                  Duration
                </th>
                <th className="w-20 px-4 py-2.5 text-left">
                  {renderThBtn("status", "Status")}
                </th>
                <th className="w-16 px-4 py-2.5 text-center font-semibold text-slate-600">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedRequests.map((req) => (
                <tr
                  key={req.srNo}
                  className="border-b border-slate-50 hover:bg-slate-50 transition-colors"
                >
                  <td className="px-4 py-2.5 text-slate-400">{req.srNo}</td>
                  <td className="px-4 py-2.5 text-slate-600">{req.type}</td>
                  <td className="px-4 py-2.5">
                    <button
                      onClick={() => setSelectedRequest(req)}
                      className="font-semibold text-[#00b4d8] hover:underline transition-colors"
                    >
                      {req.category}
                    </button>
                  </td>
                  <td className="px-4 py-2.5 text-slate-600">{req.start}</td>
                  <td className="px-4 py-2.5 text-slate-600">{req.end}</td>
                  <td className="px-4 py-2.5 text-slate-600">{req.duration}</td>
                  <td className="px-4 py-2.5">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold transition-colors cursor-default
                      ${statusStyle[req.status].base} ${statusStyle[req.status].hover}`}
                    >
                      <CheckCircle2 size={10} />
                      {req.status}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-center">
                    <button
                      onClick={() => setSelectedRequest(req)}
                      className="text-[#00b4d8] transition hover:text-[#0077b6]"
                    >
                      <Eye size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
          <span>
            Showing {(page - 1) * rowsPerPage + 1}–
            {Math.min(page * rowsPerPage, filteredRequests.length)} of{" "}
            {filteredRequests.length}
          </span>
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-slate-400">Pages</span>
            <Select
              value={rowsPerPage}
              onChange={(v) => {
                setRowsPerPage(Number(v));
                setPage(1);
              }}
              options={[10, 15, 20].map((n) => ({
                value: n,
                label: String(n),
              }))}
            />
            <button
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 hover:bg-[#00b4d8]/10 hover:text-[#00b4d8] hover:border-[#00b4d8]/30 disabled:opacity-40 transition-colors"
              disabled={page === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft size={14} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`flex h-7 w-7 items-center justify-center rounded-lg border text-xs font-semibold transition-colors ${
                  p === page
                    ? "border-[#00b4d8] bg-[#00b4d8] text-white"
                    : "border-slate-200 text-slate-600 hover:bg-[#00b4d8]/10 hover:text-[#00b4d8] hover:border-[#00b4d8]/30"
                }`}
              >
                {p}
              </button>
            ))}
            <button
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 hover:bg-[#00b4d8]/10 hover:text-[#00b4d8] hover:border-[#00b4d8]/30 disabled:opacity-40 transition-colors"
              disabled={page === totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Request Leave Modal */}
      {isModalOpen &&
        createPortal(
          <>
            <div
              className="fixed inset-0 z-[99] bg-black/30 backdrop-blur-sm"
              onClick={() => setIsModalOpen(false)}
            />
            <div className="fixed inset-0 z-[100] flex items-center justify-center px-4 pointer-events-none">
              <div className="relative w-full max-w-2xl flex flex-col overflow-hidden rounded-2xl bg-white shadow-2xl pointer-events-auto">
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                  <h2 className="text-base font-bold text-slate-900">
                    Request Leave
                  </h2>
                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
                  >
                    <X size={18} />
                  </button>
                </div>
                <div className="px-5 py-4 space-y-4">
                  <div className="grid grid-cols-3 rounded-xl bg-slate-50 p-1">
                    {[
                      ["Full Day", Calendar],
                      ["Half Day", Clock3],
                      ["Flexible", Timer],
                    ].map(([mode, Icon]) => (
                      <button
                        key={mode}
                        onClick={() => setLeaveMode(mode)}
                        className={`flex h-10 items-center justify-center gap-2 rounded-lg text-sm font-semibold transition ${
                          leaveMode === mode
                            ? "bg-white text-slate-900 shadow-sm"
                            : "text-slate-500 hover:text-slate-700"
                        }`}
                      >
                        <Icon size={15} />
                        {mode}
                      </button>
                    ))}
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Leave Type *
                    </label>
                    <Select
                      value={leaveType}
                      onChange={setLeaveType}
                      placeholder="Select leave type"
                      size="md"
                      options={[
                        { value: "Annual Leave", label: "Annual Leave" },
                        {
                          value: "Paid Cum Personal",
                          label: "Paid Cum Personal",
                        },
                        { value: "Emergency Leave", label: "Emergency Leave" },
                      ]}
                    />
                  </div>
                  {leaveMode === "Full Day" && (
                    <div>
                      <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                        Date Range *
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="date"
                          value={startDate}
                          onChange={(e) => setStartDate(e.target.value)}
                          className="h-10 flex-1 rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-[#00b4d8] focus:ring-2 focus:ring-[#00b4d8]/20 [&::-webkit-calendar-picker-indicator]:opacity-50"
                        />
                        <span className="text-sm text-slate-400">to</span>
                        <input
                          type="date"
                          value={endDate}
                          onChange={(e) => setEndDate(e.target.value)}
                          className="h-10 flex-1 rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-[#00b4d8] focus:ring-2 focus:ring-[#00b4d8]/20 [&::-webkit-calendar-picker-indicator]:opacity-50"
                        />
                      </div>
                      {leaveDuration > 0 && (
                        <p className="mt-1 text-[11px] text-slate-400">
                          Duration: {leaveDuration} days
                        </p>
                      )}
                    </div>
                  )}
                  {leaveMode === "Half Day" && (
                    <>
                      <div>
                        <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                          Date *
                        </label>
                        <input
                          type="date"
                          value={singleDate}
                          onChange={(e) => setSingleDate(e.target.value)}
                          className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-[#00b4d8] focus:ring-2 focus:ring-[#00b4d8]/20"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                          Period *
                        </label>
                        <Select
                          value={halfPeriod}
                          onChange={setHalfPeriod}
                          size="md"
                          options={[
                            {
                              value: "Morning (First Half)",
                              label: "Morning (First Half)",
                            },
                            {
                              value: "Afternoon (Second Half)",
                              label: "Afternoon (Second Half)",
                            },
                          ]}
                        />
                        <p className="mt-1 text-[11px] text-slate-400">
                          {halfPeriod.includes("Morning")
                            ? "Absent in morning, work in afternoon"
                            : "Work in morning, absent in afternoon"}
                        </p>
                      </div>
                    </>
                  )}
                  {leaveMode === "Flexible" && (
                    <>
                      <div>
                        <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                          Timing Type *
                        </label>
                        <Select
                          value={timingType}
                          onChange={setTimingType}
                          placeholder="Select timing type"
                          size="md"
                          options={[
                            { value: "Late Coming", label: "Late Coming" },
                            { value: "Early Going", label: "Early Going" },
                            { value: "Short Break", label: "Short Break" },
                          ]}
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                          Date *
                        </label>
                        <input
                          type="date"
                          value={singleDate}
                          onChange={(e) => setSingleDate(e.target.value)}
                          className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-[#00b4d8] focus:ring-2 focus:ring-[#00b4d8]/20"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                          Duration *
                        </label>
                        <Select
                          value={duration}
                          onChange={setDuration}
                          disabled={!timingType}
                          placeholder={
                            timingType
                              ? "Select duration"
                              : "Select timing type first"
                          }
                          size="md"
                          options={[
                            { value: "30 minutes", label: "30 minutes" },
                            { value: "60 minutes", label: "60 minutes" },
                            { value: "90 minutes", label: "90 minutes" },
                          ]}
                        />
                      </div>
                    </>
                  )}
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Reason *
                    </label>
                    <textarea
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      rows={3}
                      placeholder="Enter reason for leave..."
                      className="w-full resize-none rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none placeholder:text-slate-400 focus:border-[#00b4d8] focus:ring-2 focus:ring-[#00b4d8]/20"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-3">
                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      if (
                        leaveType &&
                        reason.trim() &&
                        (startDate || singleDate)
                      )
                        setIsModalOpen(false);
                    }}
                    disabled={
                      !leaveType ||
                      !reason.trim() ||
                      (!startDate && !singleDate)
                    }
                    className="rounded-xl bg-[#00b4d8] px-5 py-2 text-sm font-bold text-white hover:bg-[#0077b6] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Submit Request
                  </button>
                </div>
              </div>
            </div>
          </>,
          document.getElementById("modal-root"),
        )}

      {/* View Details Modal */}
      {selectedRequest &&
        createPortal(
          <>
            <div
              className="fixed inset-0 z-[99] bg-black/30 backdrop-blur-sm"
              onClick={() => setSelectedRequest(null)}
            />
            <div className="fixed inset-0 z-[100] flex items-center justify-center px-4 pointer-events-none">
              <div className="relative w-full max-w-lg rounded-2xl bg-white shadow-2xl pointer-events-auto">
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                  <h2 className="text-base font-bold text-slate-900">
                    Leave Request Details
                  </h2>
                  <button
                    onClick={() => setSelectedRequest(null)}
                    className="rounded-lg p-1 text-slate-400 hover:bg-[#00b4d8]/10 hover:text-[#00b4d8] transition-colors"
                  >
                    <X size={18} />
                  </button>
                </div>
                <div className="px-5 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="rounded-xl bg-slate-50 px-4 py-3">
                      <p className="text-xs text-slate-400 mb-1">Leave Type</p>
                      <p className="text-sm font-semibold text-slate-800">
                        {selectedRequest.type}
                      </p>
                    </div>
                    <div className="rounded-xl bg-slate-50 px-4 py-3">
                      <p className="text-xs text-slate-400 mb-1">Status</p>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold
                      ${selectedRequest.status === "Approved" ? "bg-green-50 text-green-700 ring-1 ring-green-200" : "bg-yellow-50 text-yellow-700 ring-1 ring-yellow-200"}`}
                      >
                        <CheckCircle2 size={11} />
                        {selectedRequest.status}
                      </span>
                    </div>
                    <div className="rounded-xl bg-slate-50 px-4 py-3">
                      <p className="text-xs text-slate-400 mb-1">Start Date</p>
                      <p className="text-sm font-semibold text-slate-800">
                        {selectedRequest.start}
                      </p>
                    </div>
                    <div className="rounded-xl bg-slate-50 px-4 py-3">
                      <p className="text-xs text-slate-400 mb-1">End Date</p>
                      <p className="text-sm font-semibold text-slate-800">
                        {selectedRequest.end}
                      </p>
                    </div>
                    <div className="rounded-xl bg-slate-50 px-4 py-3">
                      <p className="text-xs text-slate-400 mb-1">Duration</p>
                      <p className="text-sm font-semibold text-slate-800">
                        {selectedRequest.duration}
                      </p>
                    </div>
                    <div className="rounded-xl bg-slate-50 px-4 py-3">
                      <p className="text-xs text-slate-400 mb-1">Category</p>
                      <p className="text-sm font-semibold text-[#00b4d8]">
                        {selectedRequest.category}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 rounded-xl bg-slate-50 px-4 py-3">
                    <p className="text-xs text-slate-400 mb-1">Reason</p>
                    <p className="text-sm text-slate-600">
                      {selectedRequest.reason}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </>,
          document.getElementById("modal-root"),
        )}
    </div>
  );
}

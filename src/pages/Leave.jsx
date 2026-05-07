import { useMemo, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Eye,
  Filter,
  Info,
  Plus,
  Search,
  Timer,
  X,
} from "lucide-react";
import ActiveSessionBanner from "../components/common/ActiveSessionBanner";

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
  },
  {
    srNo: 2,
    type: "Half Day Leave",
    category: "Annual Leave",
    start: "08/04/2026",
    end: "08/04/2026",
    duration: "0.5 days",
    status: "Approved",
  },
  {
    srNo: 3,
    type: "Full Day Leave",
    category: "Annual Leave",
    start: "28/03/2026",
    end: "28/03/2026",
    duration: "1.00 days",
    status: "Approved",
  },
  {
    srNo: 4,
    type: "Half Day Leave",
    category: "Annual Leave",
    start: "16/02/2026",
    end: "16/02/2026",
    duration: "0.5 days",
    status: "Pending",
  },
];

function BalanceCard({ title, available, total, note, max, used, percent }) {
  return (
    <div className="rounded-xl border border-slate-100 border-l-4 border-l-[#00b4d8] bg-white p-4 shadow-sm hover:shadow-md transition-shadow">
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
      {note && <p className="mt-1 text-xs text-amber-600">{note}</p>}
      <p className="mt-2 text-xs text-[#00b4d8] font-medium">{max}</p>
      <div className="mt-2 flex justify-between text-xs">
        <span className="text-slate-500">Used: {used}</span>
        <span className="text-slate-500">{percent}% available</span>
      </div>
      <div className="mt-1.5 h-1 w-full rounded-full bg-[#00b4d8]/15">
        <div className="h-1 rounded-full bg-[#00b4d8]" style={{ width: `${percent}%` }} />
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

  const leaveDuration = useMemo(() => {
    if (!startDate || !endDate) return 0;
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      end < start
    )
      return 0;
    return Math.floor((end - start) / 86400000) + 1;
  }, [endDate, startDate]);

  const filteredRequests = useMemo(() => {
    return leaveRequests.filter(
      (req) =>
        req.type.toLowerCase().includes(query.toLowerCase()) ||
        req.category.toLowerCase().includes(query.toLowerCase()),
    );
  }, [query]);

  const totalPages = Math.ceil(filteredRequests.length / rowsPerPage);
  const paginatedRequests = filteredRequests.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage,
  );

  const openModal = () => {
    setIsModalOpen(true);
    setLeaveMode("Full Day");
  };

  return (
    <div className="space-y-4 pb-6">
      <ActiveSessionBanner className="mx-[-1.5rem] mt-[-1.5rem]" />

      {/* Leave Requests Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Leave Requests</h1>
      </div>

      {/* Leave Balances Section */}
      <div>
        <h2 className="mb-4 text-lg font-semibold text-slate-800">
          Leave Balances
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {leaveBalances.map((balance, index) => (
            <BalanceCard key={index} {...balance} />
          ))}
        </div>
      </div>

      {/* Leave Requests Table Section */}
      <div>
        {/* Search and Filter Bar */}
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex h-9 w-full max-w-xs items-center gap-2 rounded-lg border border-slate-200 bg-white px-3">
            <Search size={15} className="text-slate-400" />
            <input
              type="text"
              placeholder="Search leave requests..."
              value={query}
              onChange={(e) => { setQuery(e.target.value); setPage(1); }}
              className="w-full text-xs outline-none placeholder:text-slate-400"
            />
          </div>
          <div className="flex gap-2">
            <button className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white transition hover:bg-slate-50">
              <Filter size={15} className="text-slate-600" />
            </button>
            <button
              onClick={openModal}
              className="flex h-9 items-center gap-1.5 rounded-lg bg-[#00b4d8] px-4 text-xs font-semibold text-white transition hover:bg-[#0077b6]"
            >
              <Plus size={15} />
              Request Leave
            </button>
          </div>
        </div>

        {/* Leave Requests Table */}
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-xs">
            <thead className="bg-slate-50">
              <tr className="border-b border-slate-100">
                <th className="w-10 px-4 py-2.5 text-left font-semibold text-slate-600">Sr</th>
                <th className="w-28 px-4 py-2.5 text-left font-semibold text-slate-600">Request Type</th>
                <th className="w-28 px-4 py-2.5 text-left font-semibold text-slate-600">Category</th>
                <th className="w-24 px-4 py-2.5 text-left font-semibold text-slate-600">Start Date</th>
                <th className="w-24 px-4 py-2.5 text-left font-semibold text-slate-600">End Date</th>
                <th className="w-20 px-4 py-2.5 text-left font-semibold text-slate-600">Duration</th>
                <th className="w-20 px-4 py-2.5 text-left font-semibold text-slate-600">Status</th>
                <th className="w-16 px-4 py-2.5 text-center font-semibold text-slate-600">Action</th>
              </tr>
            </thead>
            <tbody>
              {paginatedRequests.map((request) => (
                <tr key={request.srNo} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-2.5 text-slate-400">{request.srNo}</td>
                  <td className="px-4 py-2.5">
                    <span className="rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700">
                      {request.type}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 font-semibold text-[#00b4d8]">{request.category}</td>
                  <td className="px-4 py-2.5 text-slate-600">{request.start}</td>
                  <td className="px-4 py-2.5 text-slate-600">{request.end}</td>
                  <td className="px-4 py-2.5 text-slate-600">{request.duration}</td>
                  <td className="px-4 py-2.5">
                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      request.status === "Approved"
                        ? "bg-green-50 text-green-700 ring-1 ring-green-200"
                        : "bg-yellow-50 text-yellow-700 ring-1 ring-yellow-200"
                    }`}>
                      <CheckCircle2 size={10} />
                      {request.status}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-center">
                    <button onClick={() => setSelectedRequest(request)} className="text-[#00b4d8] transition hover:text-[#0077b6]">
                      <Eye size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Table Footer with Pagination */}
        <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
          <span>
            Showing {(page - 1) * rowsPerPage + 1}–{Math.min(page * rowsPerPage, filteredRequests.length)} of {filteredRequests.length}
          </span>
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-slate-400">Pages</span>
            <select
              className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs outline-none focus:border-[#00b4d8]"
              value={rowsPerPage}
              onChange={(e) => { setRowsPerPage(Number(e.target.value)); setPage(1); }}
            >
              <option value={10}>10</option>
              <option value={15}>15</option>
              <option value={20}>20</option>
            </select>
            <button className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 hover:bg-[#00b4d8]/10 hover:text-[#00b4d8] hover:border-[#00b4d8]/30 disabled:opacity-40 transition-colors"
              disabled={page === 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
              <ChevronLeft size={14} />
            </button>
            {Array.from({ length: totalPages || 1 }, (_, i) => i + 1).map((p) => (
              <button key={p} onClick={() => setPage(p)}
                className={`flex h-7 w-7 items-center justify-center rounded-lg border text-xs font-semibold transition-colors ${
                  p === page ? "border-[#00b4d8] bg-[#00b4d8] text-white" : "border-slate-200 text-slate-600 hover:bg-[#00b4d8]/10 hover:text-[#00b4d8] hover:border-[#00b4d8]/30"
                }`}>{p}</button>
            ))}
            <button className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 hover:bg-[#00b4d8]/10 hover:text-[#00b4d8] hover:border-[#00b4d8]/30 disabled:opacity-40 transition-colors"
              disabled={page === totalPages || totalPages === 0} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="fixed inset-0 bg-black/30 backdrop-blur-sm" />
          <div className="relative w-full max-w-2xl flex flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <h2 className="text-base font-bold text-slate-900">Request Leave</h2>
              <button onClick={() => setIsModalOpen(false)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100">
                <X size={18} />
              </button>
            </div>

            <div className="px-5 py-4 space-y-4">
              {/* Tabs */}
              <div className="grid grid-cols-3 rounded-xl bg-slate-50 p-1">
                {[["Full Day", Calendar], ["Half Day", Clock3], ["Flexible", Timer]].map(([mode, Icon]) => (
                  <button key={mode} onClick={() => setLeaveMode(mode)}
                    className={`flex h-10 items-center justify-center gap-2 rounded-lg text-sm font-semibold transition ${
                      leaveMode === mode ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
                    }`}>
                    <Icon size={15} />{mode}
                  </button>
                ))}
              </div>

              {/* Leave Type */}
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">Leave Type *</label>
                <select value={leaveType} onChange={(e) => setLeaveType(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-[#00b4d8] focus:ring-2 focus:ring-[#00b4d8]/20 cursor-pointer">
                  <option value="">Select leave type</option>
                  <option>Annual Leave</option>
                  <option>Paid Cum Personal</option>
                  <option>Emergency Leave</option>
                </select>
              </div>

              {/* Date fields based on mode */}
              {leaveMode === "Full Day" && (
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">Date Range *</label>
                  <div className="flex items-center gap-2">
                    <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)}
                      className="h-10 flex-1 rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-[#00b4d8] focus:ring-2 focus:ring-[#00b4d8]/20" />
                    <span className="text-sm text-slate-400">to</span>
                    <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)}
                      className="h-10 flex-1 rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-[#00b4d8] focus:ring-2 focus:ring-[#00b4d8]/20" />
                  </div>
                  {leaveDuration > 0 && <p className="mt-1 text-[11px] text-slate-400">Duration: {leaveDuration} days</p>}
                </div>
              )}

              {leaveMode === "Half Day" && (
                <>
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">Date *</label>
                    <input type="date" value={singleDate} onChange={(e) => setSingleDate(e.target.value)}
                      className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-[#00b4d8] focus:ring-2 focus:ring-[#00b4d8]/20" />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">Period *</label>
                    <select value={halfPeriod} onChange={(e) => setHalfPeriod(e.target.value)}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#00b4d8] focus:ring-2 focus:ring-[#00b4d8]/20 cursor-pointer">
                      <option>Morning (First Half)</option>
                      <option>Afternoon (Second Half)</option>
                    </select>
                    <p className="mt-1 text-[11px] text-slate-400">{halfPeriod.includes("Morning") ? "Absent in morning, work in afternoon" : "Work in morning, absent in afternoon"}</p>
                  </div>
                </>
              )}

              {leaveMode === "Flexible" && (
                <>
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">Timing Type *</label>
                    <select value={timingType} onChange={(e) => setTimingType(e.target.value)}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#00b4d8] focus:ring-2 focus:ring-[#00b4d8]/20 cursor-pointer">
                      <option value="">Select timing type</option>
                      <option>Late Coming</option>
                      <option>Early Going</option>
                      <option>Short Break</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">Date *</label>
                    <input type="date" value={singleDate} onChange={(e) => setSingleDate(e.target.value)}
                      className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-[#00b4d8] focus:ring-2 focus:ring-[#00b4d8]/20" />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">Duration *</label>
                    <select value={duration} onChange={(e) => setDuration(e.target.value)} disabled={!timingType}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none disabled:bg-slate-50 disabled:text-slate-400 focus:border-[#00b4d8] focus:ring-2 focus:ring-[#00b4d8]/20 cursor-pointer">
                      <option value="">{timingType ? "Select duration" : "Select timing type first"}</option>
                      <option>30 minutes</option>
                      <option>60 minutes</option>
                      <option>90 minutes</option>
                    </select>
                  </div>
                </>
              )}

              {/* Reason */}
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">Reason *</label>
                <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3}
                  placeholder="Enter reason for leave..."
                  className="w-full resize-none rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none placeholder:text-slate-400 focus:border-[#00b4d8] focus:ring-2 focus:ring-[#00b4d8]/20" />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-3">
              <button onClick={() => setIsModalOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
              <button
                onClick={() => {
                  if (leaveType && reason.trim() && (startDate || singleDate)) {
                    setIsModalOpen(false);
                  }
                }}
                disabled={!leaveType || !reason.trim() || (!startDate && !singleDate)}
                className="rounded-xl bg-[#00b4d8] px-5 py-2 text-sm font-bold text-white hover:bg-[#0077b6] transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
                Submit Request
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 backdrop-blur-sm bg-black/30">
          <div className="w-full max-w-lg rounded-lg bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <h2 className="text-xl font-bold text-slate-900">
                Request Details
              </h2>
              <button
                onClick={() => setSelectedRequest(null)}
                className="text-slate-500 hover:text-slate-800"
              >
                <X size={20} />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between border-b border-slate-50 py-2">
                <span className="text-slate-500">Type</span>
                <span className="font-semibold">{selectedRequest.type}</span>
              </div>
              <div className="flex justify-between border-b border-slate-50 py-2">
                <span className="text-slate-500">Category</span>
                <span className="font-semibold text-blue-600">
                  {selectedRequest.category}
                </span>
              </div>
              <div className="flex justify-between border-b border-slate-50 py-2">
                <span className="text-slate-500">Period</span>
                <span className="font-semibold">
                  {selectedRequest.start} to {selectedRequest.end}
                </span>
              </div>
              <p className="mt-4 text-slate-500 italic">
                "Personal emergency, need leave for family function."
              </p>
            </div>
            <button
              onClick={() => setSelectedRequest(null)}
              className="mt-6 w-full rounded-lg bg-slate-100 py-2 font-semibold text-slate-700 hover:bg-slate-200"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

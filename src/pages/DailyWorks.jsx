import { useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  Download,
  Filter,
  Plus,
  Search,
  Sheet,
  X,
} from "lucide-react";
import Card from "../components/common/Card";
import ActiveSessionBanner from "../components/common/ActiveSessionBanner";

const initialUpdates = [
  {
    id: 1,
    date: "29-04-2026",
    title: "Ems Portal",
    description: "Attendance design changes and leave half completed",
    status: "Completed",
    hours: 8,
  },
  {
    id: 2,
    date: "30-04-2026",
    title: "Ems Portal",
    description: "Leave management and public holiday half design",
    status: "Completed",
    hours: 5,
  },
];

const emptyForm = {
  date: "",
  title: "",
  description: "",
  status: "Completed",
  hours: "",
};

function StatCard({ label, value, detail, icon: Icon, tone }) {
  return (
    <Card className={`border border-slate-100 border-l-4 ${tone} hover:shadow-md transition-shadow`}>
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">{value}</p>
          <p className="mt-1 text-sm text-slate-500">{detail}</p>
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#00b4d8]/10 text-[#00b4d8]">
          <Icon size={21} />
        </div>
      </div>
    </Card>
  );
}

export default function DailyWorks() {
  const [updates, setUpdates] = useState(initialUpdates);
  const [query, setQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const filteredUpdates = useMemo(() => {
    const search = query.toLowerCase();
    return updates.filter((item) =>
      `${item.date} ${item.title} ${item.description} ${item.status}`
        .toLowerCase()
        .includes(search),
    );
  }, [query, updates]);

  const totalHours = updates.reduce((sum, item) => sum + Number(item.hours), 0);
  const completedCount = updates.filter((item) => item.status === "Completed").length;

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.date || !form.title || !form.description || !form.hours) return;

    const [year, month, day] = form.date.split("-");
    setUpdates((current) => [
      {
        id: Date.now(),
        date: `${day}-${month}-${year}`,
        title: form.title,
        description: form.description,
        status: form.status,
        hours: Number(form.hours),
      },
      ...current,
    ]);
    setForm(emptyForm);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 pb-6">
      <ActiveSessionBanner className="mx-[-1.5rem]" />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            Daily Work Updates
          </h1>
          <p className="text-slate-500">
            Track daily task updates in the same clean format as your work sheet.
          </p>
        </div>
        <div className="flex gap-3">
          <button className="flex h-11 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 font-semibold text-slate-700 shadow-sm hover:bg-slate-50">
            <Download size={18} />
            Export
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex h-11 items-center gap-2 rounded-xl bg-[#00b4d8] px-5 font-semibold text-white shadow-sm hover:bg-[#0077b6] transition-colors"
          >
            <Plus size={18} />
            Add Update
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Updates"
          value={updates.length}
          detail="Daily entries added"
          icon={Sheet}
          tone="border-l-blue-600"
        />
        <StatCard
          label="Completed Tasks"
          value={completedCount}
          detail="Marked as completed"
          icon={CheckCircle2}
          tone="border-l-emerald-500"
        />
        <StatCard
          label="Total Hours"
          value={totalHours}
          detail="Reported work hours"
          icon={Clock3}
          tone="border-l-amber-500"
        />
        <StatCard
          label="Current Month"
          value="Apr"
          detail="April 2026"
          icon={CalendarDays}
          tone="border-l-cyan-500"
        />
      </div>

      <Card className="border border-slate-200">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex h-11 w-full max-w-md items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 text-slate-500 shadow-sm">
            <Search size={18} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search daily updates..."
              className="w-full bg-transparent outline-none placeholder:text-slate-400"
            />
          </div>
          <button className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-slate-50">
            <Filter size={18} />
          </button>
        </div>

        <div className="overflow-hidden rounded-lg border border-slate-200">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-slate-50">
                <tr className="border-b border-slate-200">
                  <th className="w-[150px] px-4 py-3 font-semibold text-slate-800">
                    Date
                  </th>
                  <th className="w-[210px] px-4 py-3 font-semibold text-slate-800">
                    Task Title
                  </th>
                  <th className="px-4 py-3 font-semibold text-slate-800">
                    Task Description
                  </th>
                  <th className="w-[150px] px-4 py-3 font-semibold text-slate-800">
                    Status
                  </th>
                  <th className="w-[140px] px-4 py-3 text-right font-semibold text-slate-800">
                    Total Hours
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredUpdates.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-slate-100 bg-white hover:bg-slate-50"
                  >
                    <td className="whitespace-nowrap px-4 py-4 font-medium text-slate-800">
                      {item.date}
                    </td>
                    <td className="px-4 py-4 font-semibold text-[#00b4d8]">
                      {item.title}
                    </td>
                    <td className="px-4 py-4 text-slate-700">
                      {item.description}
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700 ring-1 ring-green-200">
                        <CheckCircle2 size={13} />
                        {item.status}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right font-semibold text-slate-900">
                      {item.hours}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <span>
            Showing {filteredUpdates.length ? 1 : 0}-{filteredUpdates.length} of{" "}
            {filteredUpdates.length}
          </span>
          <span className="font-medium text-slate-700">
            Total Hours: {filteredUpdates.reduce((sum, item) => sum + item.hours, 0)}
          </span>
        </div>
      </Card>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4 py-6">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-2xl overflow-hidden rounded-lg bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h2 className="text-xl font-bold text-slate-900">
                Add Daily Update
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X size={22} />
              </button>
            </div>

            <div className="grid gap-5 px-6 py-5 md:grid-cols-2">
              <label className="block">
                <span className="mb-2 block font-semibold text-slate-800">
                  Date
                </span>
                <input
                  type="date"
                  value={form.date}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, date: event.target.value }))
                  }
                  className="h-11 w-full rounded-lg border border-slate-200 px-4 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </label>
              <label className="block">
                <span className="mb-2 block font-semibold text-slate-800">
                  Total Hours
                </span>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={form.hours}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, hours: event.target.value }))
                  }
                  placeholder="8"
                  className="h-11 w-full rounded-lg border border-slate-200 px-4 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </label>
              <label className="block md:col-span-2">
                <span className="mb-2 block font-semibold text-slate-800">
                  Task Title
                </span>
                <input
                  value={form.title}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, title: event.target.value }))
                  }
                  placeholder="Ems Portal"
                  className="h-11 w-full rounded-lg border border-slate-200 px-4 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </label>
              <label className="block md:col-span-2">
                <span className="mb-2 block font-semibold text-slate-800">
                  Task Description
                </span>
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      description: event.target.value,
                    }))
                  }
                  placeholder="Describe today's work update"
                  className="w-full resize-none rounded-lg border border-slate-200 px-4 py-3 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </label>
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-100 px-6 py-4">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg border border-slate-200 px-5 py-2 font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#00b4d8] px-6 py-2 font-semibold text-white hover:bg-[#0077b6] transition-colors"
              >
                Save Update
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

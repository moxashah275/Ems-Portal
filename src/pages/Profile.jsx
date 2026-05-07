import { useState } from "react";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Building2,
  Calendar,
  Edit3,
  CheckCircle2,
  Clock,
  FileText,
  Award,
  Camera,
  Save,
  Check,
  X,
} from "lucide-react";
import Card from "../components/common/Card";

const PROFILE = {
  name: "Moxa Shah",
  role: "Frontend Developer",
  department: "Engineering",
  email: "shahmoxa04@gmail.com",
  phone: "+91 98765 43210",
  location: "Surat, Gujarat",
  joinDate: "January 15, 2024",
  employeeId: "DW-2024-042",
  manager: "Rahul Mehta",
  bio: "Passionate frontend developer building beautiful, performant web experiences.",
  presentDays: 0,
  totalHours: 0,
  totalMinutes: 0,
  leaveBalance: 0,
  projects: 0,
};

const getSaved = () => {
  try {
    const s = localStorage.getItem("ems_profile");
    return s ? { ...PROFILE, ...JSON.parse(s) } : PROFILE;
  } catch { return PROFILE; }
};

const toneMap = {
  green: "bg-green-50 text-green-600 ring-green-200",
  blue: "bg-blue-50 text-blue-600 ring-blue-200",
  purple: "bg-purple-50 text-purple-600 ring-purple-200",
  amber: "bg-amber-50 text-amber-600 ring-amber-200",
};

export default function Profile() {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(getSaved);
  const [saved, setSaved] = useState(getSaved);

  // Helper to get nested value from an object
  const getNestedValue = (obj, path) => {
    return path.split(".").reduce((acc, part) => acc && acc[part], obj);
  };

  // Helper to set nested value in an object immutably
  const setNestedValue = (obj, path, value) => {
    const parts = path.split(".");
    const newObj = { ...obj }; // Shallow copy for the first level
    let current = newObj;
    for (let i = 0; i < parts.length - 1; i++) {
      if (!current[parts[i]]) {
        current[parts[i]] = {}; // Create new object if path doesn't exist
      } else {
        current[parts[i]] = { ...current[parts[i]] }; // Copy existing object
      }
      current = current[parts[i]];
    }
    current[parts[parts.length - 1]] = value;
    return newObj;
  };
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSave = () => {
    setSaved({ ...form });
    localStorage.setItem("ems_profile", JSON.stringify(form));
    setEditing(false);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const handleCancel = () => {
    setForm({ ...saved });
    setEditing(false);
  };

  const displayStats = [
    {
      label: "Present Days",
      value: String(saved.presentDays),
      icon: CheckCircle2,
      tone: "green",
    },
    {
      label: "Total Hours",
      value: `${saved.totalHours}h ${saved.totalMinutes}m`,
      icon: Clock,
      tone: "blue",
    },
    {
      label: "Leave Balance",
      value: String(saved.leaveBalance),
      icon: FileText,
      tone: "purple",
    },
    {
      label: "Projects",
      value: String(saved.projects),
      icon: Award,
      tone: "amber",
    },
  ];

  const Field = ({ icon: Icon, label, field, type = "text" }) => (
    <div className="flex flex-col gap-1">
      <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
        <Icon size={12} />
        {label}
      </label>
      {editing ? (
        <input
          type={type}
          value={getNestedValue(form, field)}
          onChange={(e) =>
            setForm((p) =>
              setNestedValue(
                p,
                field,
                type === "number" ? Number(e.target.value) : e.target.value,
              ),
            )
          }
          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-800 outline-none focus:border-[#00b4d8] focus:ring-2 focus:ring-[#00b4d8]/20 transition-all"
        />
      ) : (
        <p className="text-sm font-medium text-slate-800">
          {getNestedValue(saved, field)}
        </p>
      )}
    </div>
  );

  return (
    <div className="space-y-4 py-1">
      {/* Hero Card */}
      <Card className="animate-slide-up overflow-hidden border border-slate-100 p-0">
        {/* Banner */}
        <div className="h-28 bg-gradient-to-r from-[#0077b6] via-[#00b4d8] to-[#90e0ef] relative">
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          />
        </div>

        <div className="px-8 pb-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            {/* Avatar */}
            <div className="-mt-12 flex items-end gap-5">
              <div className="relative">
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-[#00b4d8] to-[#0077b6] text-3xl font-bold text-white shadow-lg ring-4 ring-white">
                  M
                </div>
                <button className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-white shadow-md ring-1 ring-slate-200 text-slate-500 hover:text-[#00b4d8] transition-colors">
                  <Camera size={13} />
                </button>
              </div>
              <div className="mb-1">
                <h1 className="text-xl font-bold text-slate-900">
                  {saved.name}
                </h1>
                <p className="text-sm text-slate-500">
                  {saved.role} · {saved.department}
                </p>
                <span className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-semibold text-green-600 ring-1 ring-green-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
                  Active
                </span>
              </div>
            </div>

            {/* Edit / Save buttons */}
            <div className="flex items-center gap-3 sm:mb-1">
              {editing ? (
                <>
                  <button
                    onClick={handleCancel}
                    className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
                  >
                    <X size={15} />
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    className="flex items-center gap-2 rounded-lg bg-[#00b4d8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0077b6] transition-colors shadow-sm"
                  >
                    <Save size={15} />
                    Save Changes
                  </button>
                </>
              ) : (
                <>
                  {showSuccess && (
                    <span className="flex items-center gap-1.5 text-sm font-semibold text-green-600 animate-fade-in">
                      <Check size={16} /> Changes saved!
                    </span>
                  )}
                  <button
                    onClick={() => setEditing(true)}
                    className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-[#00b4d8]/10 hover:text-[#00b4d8] hover:border-[#00b4d8]/30 transition-all"
                  >
                    <Edit3 size={15} />
                    Edit Profile
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Bio */}
          <div className="mt-4">
            {editing ? (
              <textarea
                value={form.bio}
                onChange={(e) =>
                  setForm((p) => ({ ...p, bio: e.target.value }))
                }
                rows={2}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#00b4d8] focus:ring-2 focus:ring-[#00b4d8]/20 transition-all resize-none"
              />
            ) : (
              <p className="text-sm text-slate-500">{saved.bio}</p>
            )}
          </div>
        </div>
      </Card>

      {/* Stats Row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {displayStats.map((s, i) => (
          <Card
            key={s.label}
            className={`animate-slide-up-delay-${i + 1} border border-slate-100 p-4`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ${toneMap[s.tone]}`}
              >
                <s.icon size={18} />
              </div>
              <div>
                <p className="text-xs text-slate-400 font-medium">{s.label}</p>
                <p className="text-xl font-bold text-slate-800 animate-count-up">
                  {s.value}
                </p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Info Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="animate-slide-up-delay-2 border border-slate-100">
          <h3 className="mb-5 flex items-center gap-2 text-base font-bold text-slate-800">
            <User size={17} className="text-[#00b4d8]" />
            Personal Information
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field icon={User} label="Full Name" field="name" />
            <Field icon={Mail} label="Email" field="email" type="email" />
            <Field icon={Phone} label="Phone" field="phone" />
            <Field icon={MapPin} label="Location" field="location" />
          </div>
        </Card>

        <Card className="animate-slide-up-delay-3 border border-slate-100">
          <h3 className="mb-5 flex items-center gap-2 text-base font-bold text-slate-800">
            <Building2 size={17} className="text-[#00b4d8]" />
            Work Information
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field icon={Building2} label="Department" field="department" />
            <Field icon={Award} label="Role" field="role" />
            <Field icon={Calendar} label="Join Date" field="joinDate" />
            <Field icon={User} label="Manager" field="manager" />
            <div className="flex flex-col gap-1 sm:col-span-2">
              <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
                <Award size={12} />
                Employee ID
              </label>
              <p className="text-sm font-mono font-semibold text-[#00b4d8]">
                {saved.employeeId}
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

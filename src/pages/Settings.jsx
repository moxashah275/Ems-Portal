import { useState } from "react";
import {
  Bell,
  Lock,
  Moon,
  Palette,
  Save,
  Shield,
  Sun,
  Monitor,
} from "lucide-react";
import Card from "../components/common/Card";
import { useToast } from "../components/common/Toast";
import Select from "../components/common/Select";

const Section = ({ icon: Icon, title, children }) => (
  <Card className="border border-slate-100">
    <div className="mb-2 flex items-center gap-2.5 border-b border-slate-100 pb-1">
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#00b4d8]/10 text-[#00b4d8]">
        <Icon size={16} />
      </div>
      <h3 className="text-[15px] font-bold text-slate-800">{title}</h3>
    </div>
    <div className="space-y-4">{children}</div>
  </Card>
);

const Field = ({ label, hint, children }) => (
  <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <p className="text-sm font-semibold text-slate-700">{label}</p>
      {hint && <p className="text-xs text-slate-400">{hint}</p>}
    </div>
    <div className="sm:w-64">{children}</div>
  </div>
);

const Toggle = ({ checked, onChange }) => (
  <button
    type="button"
    onClick={() => onChange(!checked)}
    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${checked ? "bg-[#00b4d8]" : "bg-slate-200"}`}
  >
    <span
      className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-6" : "translate-x-1"}`}
    />
  </button>
);

const inputCls =
  "h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-800 outline-none focus:border-[#00b4d8] focus:ring-2 focus:ring-[#00b4d8]/20 transition-all";

export default function Settings() {
  const { showToast } = useToast();
  const [notifs, setNotifs] = useState({
    email: true, // Keep email notifications enabled by default
    birthday: true,
    leave: true,
    attendance: false,
  });
  const [theme, setTheme] = useState("light");
  const [lang, setLang] = useState("en");
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    showToast({ message: "Settings saved successfully.", tone: "success" });
    setTimeout(() => setSaved(false), 2500);
  };

  const updateNotification = (key, value, label) => {
    setNotifs((p) => ({ ...p, [key]: value }));
    showToast({
      message: `${label} ${value ? "enabled" : "disabled"}.`,
      tone: value ? "success" : "info",
    });
  };

  return (
    <div className="space-y-1 pb-5 pt-0">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Settings</h1>
        {/* Removed descriptive text as per request */}
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {/* Notifications */}
        <Section icon={Bell} title="Notifications">
          {[
            {
              key: "email",
              label: "Email Notifications",
              hint: "Receive updates via email",
            },
            {
              key: "browser",
              label: "Browser Notifications",
              hint: "Push alerts in browser",
            },
            {
              key: "birthday",
              label: "Birthday Reminders",
              hint: "Team member birthdays",
            },
            {
              key: "leave",
              label: "Leave Status Updates",
              hint: "Approval / rejection alerts",
            },
            {
              key: "attendance",
              label: "Attendance Reminders",
              hint: "Daily check-in reminders",
            },
          ].map(({ key, label, hint }) => (
            <Field key={key} label={label} hint={hint}>
              <div className="flex justify-end">
                <Toggle
                  checked={notifs[key]}
                  onChange={(v) => updateNotification(key, v, label)}
                />
              </div>
            </Field>
          ))}
        </Section>

        {/* Appearance */}
        <Section icon={Palette} title="Appearance">
          <Field label="Theme" hint="Choose your preferred theme">
            <div className="flex gap-2">
              {[
                { value: "light", icon: Sun, label: "Light" },
                { value: "dark", icon: Moon, label: "Dark" },
                { value: "auto", icon: Monitor, label: "Auto" },
              ].map(({ value, icon: Icon, label }) => (
                <button
                  key={value}
                  onClick={() => setTheme(value)}
                  className={`flex flex-1 flex-col items-center gap-1 rounded-xl border py-2.5 text-xs font-semibold transition-all ${
                    theme === value
                      ? "border-[#00b4d8] bg-[#00b4d8]/10 text-[#00b4d8]"
                      : "border-slate-200 text-slate-500 hover:border-slate-300"
                  }`}
                >
                  <Icon size={16} />
                  {label}
                </button>
              ))}
            </div>
          </Field>
          <Field label="Language" hint="Portal display language">
            <Select
              value={lang}
              onChange={setLang}
              size="md"
              options={[
                { value: "en", label: "English" },
                { value: "gu", label: "Gujarati" },
                { value: "hi", label: "Hindi" },
              ]}
            />
          </Field>
          <Field label="Timezone">
            <Select
              value={timezone}
              onChange={setTimezone}
              size="md"
              options={[
                {
                  value: "Asia/Kolkata",
                  label: "IST — Asia/Kolkata (UTC+5:30)",
                },
                { value: "UTC", label: "UTC" },
                { value: "America/New_York", label: "EST — New York" },
              ]}
            />
          </Field>
          <Field label="Date Format">
            <Select
              value="dd/mm/yyyy"
              onChange={() => {}}
              size="md"
              options={[
                { value: "dd/mm/yyyy", label: "DD/MM/YYYY" },
                { value: "mm/dd/yyyy", label: "MM/DD/YYYY" },
                { value: "yyyy-mm-dd", label: "YYYY-MM-DD" },
              ]}
            />
          </Field>
        </Section>

        {/* Security */}
        <Section icon={Shield} title="Security">
          <Field label="Current Password">
            <input
              className={inputCls}
              type="password"
              placeholder="••••••••"
            />
          </Field>
          <Field label="New Password">
            <input
              className={inputCls}
              type="password"
              placeholder="••••••••"
            />
          </Field>
          <Field label="Confirm Password">
            <input
              className={inputCls}
              type="password"
              placeholder="••••••••"
            />
          </Field>
          <Field label="Two-Factor Auth" hint="Extra layer of security">
            <div className="flex justify-end">
              <Toggle checked={false} onChange={() => {}} />
            </div>
          </Field>
          <Field label="Session Timeout" hint="Auto logout after inactivity">
            <Select
              value="30 minutes"
              onChange={() => {}}
              size="md"
              options={[
                { value: "30 minutes", label: "30 minutes" },
                { value: "1 hour", label: "1 hour" },
                { value: "4 hours", label: "4 hours" },
                { value: "Never", label: "Never" },
              ]}
            />
          </Field>
        </Section>
      </div>

      {/* Save Button */}
      <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-2">
        {saved && (
          <span className="flex items-center gap-1.5 text-sm font-semibold text-green-600">
            <Lock size={14} />
            Settings saved successfully!
          </span>
        )}
        <button
          onClick={handleSave}
          className="flex items-center gap-2 rounded-xl bg-[#00b4d8] px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#0077b6] transition-colors"
        >
          <Save size={15} />
          Save Changes
        </button>
      </div>
    </div>
  );
}

import { useState } from "react";
import {
  Bell,
  Globe,
  Lock,
  Moon,
  Palette,
  Save,
  Shield,
  Sun,
  User,
  Monitor,
} from "lucide-react";
import Card from "../components/common/Card";

const Section = ({ icon: Icon, title, children }) => (
  <Card className="border border-slate-100">
    <div className="mb-5 flex items-center gap-2.5 border-b border-slate-100 pb-4">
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
  const [notifs, setNotifs] = useState({
    email: true,
    browser: true,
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
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-5 py-5">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900">Settings</h1>
        <p className="text-sm text-slate-400">
          Manage your account preferences and portal settings
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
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
                  onChange={(v) => setNotifs((p) => ({ ...p, [key]: v }))}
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
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              className={inputCls}
            >
              <option value="en">English</option>
              <option value="gu">Gujarati</option>
              <option value="hi">Hindi</option>
            </select>
          </Field>
          <Field label="Timezone">
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className={inputCls}
            >
              <option value="Asia/Kolkata">
                IST — Asia/Kolkata (UTC+5:30)
              </option>
              <option value="UTC">UTC</option>
              <option value="America/New_York">EST — New York</option>
            </select>
          </Field>
          <Field label="Date Format">
            <select className={inputCls} defaultValue="dd/mm/yyyy">
              <option value="dd/mm/yyyy">DD/MM/YYYY</option>
              <option value="mm/dd/yyyy">MM/DD/YYYY</option>
              <option value="yyyy-mm-dd">YYYY-MM-DD</option>
            </select>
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
            <select className={inputCls}>
              <option>30 minutes</option>
              <option>1 hour</option>
              <option>4 hours</option>
              <option>Never</option>
            </select>
          </Field>
        </Section>
      </div>

      {/* Save Button */}
      <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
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

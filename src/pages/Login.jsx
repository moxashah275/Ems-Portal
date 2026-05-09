import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Lock,
 Mail,
  Eye,
  EyeOff,
} from "lucide-react";

import dwLogo from "../assets/image.png";

export default function Login({ auth }) {
  const { isAuthenticated, login } = auth;

  const navigate = useNavigate();
  const location = useLocation();

  const [identifier, setIdentifier] = useState("moxa123@gmail.com");
  const [password, setPassword] = useState("moxa@123");

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const from = location.state?.from?.pathname || "/dashboard";

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  const handleSubmit = (e) => {
    e.preventDefault();

    const result = login({
      identifier,
      password,
    });

    if (!result.ok) {
      setError(result.message);
      return;
    }

    navigate(from, { replace: true });
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f4fbff] px-6 py-10">

      {/* SUPER UNIQUE PREMIUM BACKGROUND */}
      <div className="absolute inset-0 overflow-hidden">

        {/* MAIN GRADIENT */}
        <div className="absolute inset-0 bg-[linear-gradient(135deg,#ffffff_0%,#eefaff_35%,#d8f3ff_100%)]" />

        {/* LARGE AURORA LIGHTS */}
        <div className="absolute left-[-300px] top-[-250px] h-[800px] w-[800px] rounded-full bg-cyan-200/45 blur-[180px]" />

        <div className="absolute right-[-250px] top-[5%] h-[700px] w-[700px] rounded-full bg-sky-200/40 blur-[170px]" />

        <div className="absolute bottom-[-320px] left-[18%] h-[850px] w-[850px] rounded-full bg-blue-100/50 blur-[200px]" />

        {/* CENTER GLOW */}
        <div className="absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/80 blur-[140px]" />

        {/* MESH OVERLAY */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.7),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(255,255,255,0.6),transparent_35%)]" />

        {/* FLOATING GLASS BLOBS */}
        <div className="absolute left-[7%] top-[18%] h-48 w-48 rotate-[20deg] rounded-[45px] border border-white/70 bg-white/25 backdrop-blur-2xl shadow-[0_15px_50px_rgba(255,255,255,0.45)]" />

        <div className="absolute right-[9%] top-[22%] h-32 w-32 rotate-45 rounded-[32px] border border-white/70 bg-cyan-100/30 backdrop-blur-xl" />

        <div className="absolute bottom-[12%] right-[12%] h-60 w-60 rounded-full border border-white/70 bg-white/20 backdrop-blur-2xl shadow-[0_15px_50px_rgba(255,255,255,0.45)]" />

        <div className="absolute bottom-[16%] left-[12%] h-40 w-40 rounded-full bg-sky-100/40 blur-3xl" />

        {/* LIGHT WAVES */}
        <div className="absolute top-[24%] h-[2px] w-full bg-gradient-to-r from-transparent via-cyan-200/60 to-transparent" />

        <div className="absolute bottom-[26%] h-[2px] w-full bg-gradient-to-r from-transparent via-sky-200/60 to-transparent" />

        {/* SMALL GLOW DOTS */}
        <div className="absolute left-[22%] top-[20%] h-3 w-3 rounded-full bg-cyan-300/80 shadow-[0_0_20px_#67e8f9]" />

        <div className="absolute right-[24%] top-[36%] h-2.5 w-2.5 rounded-full bg-sky-300/80 shadow-[0_0_18px_#7dd3fc]" />

        <div className="absolute bottom-[24%] left-[36%] h-2 w-2 rounded-full bg-blue-200/80 shadow-[0_0_15px_#bfdbfe]" />

      </div>

      {/* MAIN CONTAINER */}
      <div className="relative z-10 grid w-full max-w-[1180px] overflow-hidden rounded-[38px] border border-slate-200 bg-white shadow-[0_18px_50px_rgba(15,23,42,0.06)] lg:grid-cols-[1.1fr_0.9fr]">

        {/* LEFT SIDE */}
        <section className="relative hidden overflow-hidden bg-white px-16 py-14 lg:flex lg:flex-col lg:justify-center">

          {/* CONTENT */}
          <div className="relative z-10">

            {/* TITLE */}
            <h1 className="mt-8 max-w-[520px] text-7xl font-black leading-[0.92] tracking-tight text-slate-900">
              Workforce
              <br />
              Management
              <br />
              Solution
            </h1>

            {/* TEXT */}
            <p className="mt-6 max-w-[500px] text-[16px] leading-8 font-medium text-slate-500">
              Securely manage employee attendance, payroll,
              workflow and company operations with a modern
              enterprise platform.
            </p>

            {/* STATS */}
            <div className="mt-10 flex gap-5">

              <div className="rounded-3xl border border-slate-100 bg-[#fafcff] px-6 py-5 shadow-[0_8px_20px_rgba(15,23,42,0.04)]">
                <h3 className="text-3xl font-black text-slate-900">
                  2.5K+
                </h3>

                <p className="mt-1 text-sm font-semibold text-slate-500">
                  Active Employees
                </p>
              </div>

              <div className="rounded-3xl border border-slate-100 bg-[#fafcff] px-6 py-5 shadow-[0_8px_20px_rgba(15,23,42,0.04)]">
                <h3 className="text-3xl font-black text-slate-900">
                  99.9%
                </h3>

                <p className="mt-1 text-sm font-semibold text-slate-500">
                  System Security
                </p>
              </div>

            </div>
          </div>
        </section>

        {/* RIGHT SIDE */}
        <section className="relative flex items-center justify-center bg-[#fcfdff] px-6 py-10 sm:px-10">

          {/* LOGIN CARD */}
          <div className="relative w-full max-w-[420px] rounded-[34px] border border-slate-200 bg-white p-8 shadow-[0_12px_35px_rgba(15,23,42,0.06)] sm:p-10">

            {/* LOGO */}
            <div className="flex justify-center">
              <div className="flex h-24 w-24 items-center justify-center rounded-full border border-cyan-100 bg-white shadow-[0_8px_20px_rgba(6,182,212,0.06)]">
                <img
                  src={dwLogo}
                  alt="DIGIWAVE"
                  className="h-14 object-contain"
                />
              </div>
            </div>

            {/* TITLE */}
            <div className="mt-6 text-center">
              <h2 className="text-[40px] font-black tracking-tight text-slate-900">
                Sign In
              </h2>
            </div>

            {/* FORM */}
            <form onSubmit={handleSubmit} className="mt-8 space-y-5">

              {/* EMAIL */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.18em] text-slate-500">
                  <Mail size={14} />
                  Email
                </label>

                <div className="relative">
                  <input
                    type="email"
                    value={identifier}
                    onChange={(e) => {
                      setIdentifier(e.target.value);
                      setError("");
                    }}
                    placeholder="moxa123@gmail.com"
                    className="h-14 w-full rounded-2xl border border-slate-200 bg-slate-50 px-5 text-sm font-semibold text-slate-800 outline-none transition-all duration-300 placeholder:text-slate-400 focus:border-cyan-500 focus:bg-white focus:ring-4 focus:ring-cyan-100"
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.18em] text-slate-500">
                  <Lock size={14} />
                  Password
                </label>

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError("");
                    }}
                    placeholder="moxa@123"
                    className="h-14 w-full rounded-2xl border border-slate-200 bg-slate-50 px-5 pr-14 text-sm font-semibold text-slate-800 outline-none transition-all duration-300 placeholder:text-slate-400 focus:border-cyan-500 focus:bg-white focus:ring-4 focus:ring-cyan-100"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword((prev) => !prev)
                    }
                    className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-xl text-slate-500 transition-all duration-300 hover:bg-cyan-50 hover:text-cyan-600"
                  >
                    {showPassword ? (
                      <EyeOff size={20} />
                    ) : (
                      <Eye size={20} />
                    )}
                  </button>
                </div>
              </div>

              {/* REMEMBER */}
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-600">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500"
                  />
                  Remember Me
                </label>

                <button
                  type="button"
                  className="text-sm font-bold text-cyan-600 transition hover:text-cyan-700"
                >
                  Forgot Password?
                </button>
              </div>

              {/* ERROR */}
              {error && (
                <div className="rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
                  {error}
                </div>
              )}

              {/* BUTTON */}
              <button
                type="submit"
                className="flex h-14 w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-sm font-black tracking-[0.08em] text-white shadow-[0_14px_30px_rgba(6,182,212,0.20)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(6,182,212,0.24)] active:scale-[0.98]"
              >
                Sign In
                <ArrowRight size={18} />
              </button>

            </form>
          </div>
        </section>
      </div>
    </main>
  );
}
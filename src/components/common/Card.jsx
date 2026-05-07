export default function Card({ children, className = "" }) {
  return (
    <div className={`bg-white rounded-xl shadow-sm border border-slate-100 p-5 transition-all duration-200 hover:shadow-md ${className}`}>
      {children}
    </div>
  );
}

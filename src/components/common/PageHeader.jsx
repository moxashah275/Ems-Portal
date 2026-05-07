export default function PageHeader({ title, subtitle = "" }) {
  return (
    <div className="mb-5">
      <h1 className="text-4xl font-bold text-gray-900 tracking-tight">
        {title}
      </h1>
      {subtitle && (
        <p className="text-lg text-gray-500 mt-2 font-medium">{subtitle}</p>
      )}
    </div>
  );
}

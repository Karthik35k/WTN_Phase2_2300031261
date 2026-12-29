export default function LoadingSpinner({ label = 'Loading...', fullPage = false }) {
  const inner = (
    <div className="flex flex-col items-center justify-center gap-3 py-12">
      <div className="h-9 w-9 animate-spin rounded-full border-4 border-navy-100 border-t-brand-500" />
      {label && <p className="text-sm font-medium text-slate-500">{label}</p>}
    </div>
  );
  if (fullPage) {
    return <div className="flex min-h-[60vh] items-center justify-center">{inner}</div>;
  }
  return inner;
}

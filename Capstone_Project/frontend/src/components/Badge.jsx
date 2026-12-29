import { STATUS_COLORS } from '../utils/format';

export default function Badge({ status, children, className = '' }) {
  const text = children || status;
  const style = STATUS_COLORS[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style} ${className}`}>
      {text}
    </span>
  );
}

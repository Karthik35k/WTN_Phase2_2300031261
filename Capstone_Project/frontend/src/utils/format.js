export const formatPrice = (price, listingType = 'buy') => {
  const num = Number(price) || 0;
  if (listingType === 'rent') {
    return `₹${num.toLocaleString('en-IN')}/mo`;
  }
  if (num >= 10000000) {
    return `₹${(num / 10000000).toFixed(2).replace(/\.00$/, '')} Cr`;
  }
  if (num >= 100000) {
    return `₹${(num / 100000).toFixed(2).replace(/\.00$/, '')} L`;
  }
  return `₹${num.toLocaleString('en-IN')}`;
};

export const formatDate = (iso) => {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const formatDateTime = (iso) => {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const getPrimaryImage = (property) => {
  const imgs = property?.images || [];
  const primary = imgs.find((i) => i.isPrimary) || imgs[0];
  return (
    primary?.url ||
    'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1000&q=80'
  );
};

export const STATUS_COLORS = {
  Available: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Sold: 'bg-rose-50 text-rose-700 border-rose-200',
  Rented: 'bg-amber-50 text-amber-700 border-amber-200',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Contacted: 'bg-sky-50 text-sky-700 border-sky-200',
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  Rescheduled: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Cancelled: 'bg-slate-100 text-slate-600 border-slate-200',
};

export const AMENITIES_OPTIONS = [
  'Lift',
  'Power Backup',
  'Covered Parking',
  '24x7 Security',
  'CCTV',
  'Gym',
  'Swimming Pool',
  'Clubhouse',
  'Children Play Area',
  'Garden',
  'Private Garden',
  'Modular Kitchen',
  'AC',
  'Intercom',
  'Rainwater Harvesting',
  'Solar Panels',
  'EV Charging',
  'Jogging Track',
  'Gated Layout',
];

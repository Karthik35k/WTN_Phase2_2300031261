import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Search, Trash2, Edit3, Eye, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';
import { formatPrice, getPrimaryImage } from '../utils/format';
import LoadingSpinner from '../components/LoadingSpinner';

export default function PropertyManagementPage() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [listingType, setListingType] = useState('');

  const load = () => {
    setLoading(true);
    api
      .get('/search', {
        params: {
          q: q || undefined,
          listingType: listingType || undefined,
          includeAllStatuses: 'true',
          limit: 50,
        },
      })
      .then((res) => setProperties(res.data.data || []))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(load, [listingType]);

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/properties/${id}/status`, { status });
      setProperties((prev) => prev.map((p) => (p._id === id ? { ...p, status } : p)));
      toast.success(`Updated status to ${status}`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const toggleFeatured = async (p) => {
    try {
      const fd = new FormData();
      fd.append('isFeatured', String(!p.isFeatured));
      await api.put(`/properties/${p._id}`, fd);
      setProperties((prev) => prev.map((item) => (item._id === p._id ? { ...item, isFeatured: !p.isFeatured } : item)));
      toast.success(!p.isFeatured ? 'Marked as featured' : 'Removed from featured');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDelete = async (p) => {
    if (!window.confirm(`Delete "${p.title}" permanently?`)) return;
    try {
      await api.delete(`/properties/${p._id}`);
      setProperties((prev) => prev.filter((item) => item._id !== p._id));
      toast.success('Property deleted');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-navy-900">
            <Building2 className="h-6 w-6 text-brand-500" /> Property Management
          </h1>
          <p className="text-sm text-slate-500">Review, feature, update availability, or remove any listing across the platform.</p>
        </div>
        <Link to="/agent/properties/new" className="btn-primary">
          + Add Property
        </Link>
      </div>

      <div className="card mb-5 flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            className="input-field pl-10"
            placeholder="Search by title, city, or locality..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && load()}
          />
        </div>
        <select className="input-field sm:w-44" value={listingType} onChange={(e) => setListingType(e.target.value)}>
          <option value="">Buy & Rent</option>
          <option value="buy">For Sale</option>
          <option value="rent">For Rent</option>
        </select>
        <button onClick={load} className="btn-navy">
          Filter
        </button>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading properties..." />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3 text-left">Property</th>
                  <th className="px-4 py-3 text-left">Agent</th>
                  <th className="px-4 py-3 text-left">Category</th>
                  <th className="px-4 py-3 text-left">Price / Rent</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {properties.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={getPrimaryImage(p)} alt="" className="h-12 w-16 rounded-lg object-cover" />
                        <div>
                          <p className="line-clamp-1 font-bold text-navy-900">{p.title}</p>
                          <p className="text-xs text-slate-500">{p.location?.locality}, {p.location?.city}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{p.agentSnapshot?.name || '—'}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded px-2 py-0.5 text-xs font-bold uppercase text-white ${
                          p.listingType === 'buy' ? 'bg-navy-900' : 'bg-brand-500'
                        }`}
                      >
                        {p.listingType === 'buy' ? 'Sale' : 'Rent'}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-bold text-navy-900">{formatPrice(p.price, p.listingType)}</td>
                    <td className="px-4 py-3">
                      <select
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-navy-900"
                        value={p.status}
                        onChange={(e) => updateStatus(p._id, e.target.value)}
                      >
                        <option value="Available">Available</option>
                        <option value="Sold">Sold</option>
                        <option value="Rented">Rented</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => toggleFeatured(p)}
                          className={`rounded-lg border p-2 ${p.isFeatured ? 'border-amber-300 bg-amber-50 text-amber-500' : 'border-slate-200 text-slate-400 hover:text-amber-500'}`}
                          title="Toggle Featured"
                        >
                          <Star className={`h-4 w-4 ${p.isFeatured ? 'fill-amber-500' : ''}`} />
                        </button>
                        <Link to={`/properties/${p._id}`} className="rounded-lg border border-slate-200 p-2 text-navy-700 hover:bg-navy-50" title="View">
                          <Eye className="h-4 w-4" />
                        </Link>
                        <Link to={`/agent/properties/edit/${p._id}`} className="rounded-lg border border-slate-200 p-2 text-navy-700 hover:bg-navy-50" title="Edit">
                          <Edit3 className="h-4 w-4" />
                        </Link>
                        <button onClick={() => handleDelete(p)} className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50" title="Delete">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

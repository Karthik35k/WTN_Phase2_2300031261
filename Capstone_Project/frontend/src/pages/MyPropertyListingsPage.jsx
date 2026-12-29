import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Edit3, Trash2, Eye, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';
import { formatPrice, getPrimaryImage } from '../utils/format';
import LoadingSpinner from '../components/LoadingSpinner';
import Badge from '../components/Badge';

export default function MyPropertyListingsPage() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api
      .get('/properties/my-listings')
      .then((res) => setListings(res.data.data || []))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/properties/${id}/status`, { status });
      setListings((prev) => prev.map((p) => (p._id === id ? { ...p, status } : p)));
      toast.success(`Status updated to ${status}`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}" permanently?`)) return;
    try {
      await api.delete(`/properties/${id}`);
      setListings((prev) => prev.filter((p) => p._id !== id));
      toast.success('Property deleted');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">My Property Listings</h1>
          <p className="text-sm text-slate-500">Manage availability, pricing, photos, and edits for your properties.</p>
        </div>
        <Link to="/agent/properties/new" className="btn-primary">
          <PlusCircle className="h-4 w-4" /> Add New Property
        </Link>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading your listings..." />
      ) : listings.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-lg font-bold text-navy-900">No listings yet</p>
          <p className="mt-1 text-sm text-slate-500">Publish your first property to start receiving enquiries and site visits.</p>
          <Link to="/agent/properties/new" className="btn-primary mt-5">
            + Post Property
          </Link>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3 text-left">Property</th>
                  <th className="px-4 py-3 text-left">Category</th>
                  <th className="px-4 py-3 text-left">Price / Rent</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Views</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {listings.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={getPrimaryImage(p)} alt="" className="h-14 w-20 shrink-0 rounded-lg object-cover" />
                        <div className="min-w-0">
                          <Link to={`/properties/${p._id}`} className="line-clamp-1 font-bold text-navy-900 hover:text-brand-600">
                            {p.title}
                          </Link>
                          <p className="flex items-center gap-1 text-xs text-slate-500">
                            <MapPin className="h-3 w-3" /> {p.location?.locality}, {p.location?.city}
                          </p>
                          <p className="text-xs text-slate-400">
                            {p.propertyType} {p.bhk > 0 ? `• ${p.bhk} BHK` : ''} • {p.areaSqFt} sqft
                          </p>
                        </div>
                      </div>
                    </td>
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
                      <div className="flex items-center gap-2">
                        <select
                          className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-navy-900 focus:border-brand-500 focus:outline-none"
                          value={p.status}
                          onChange={(e) => updateStatus(p._id, e.target.value)}
                        >
                          <option value="Available">Available</option>
                          <option value="Sold">Sold</option>
                          <option value="Rented">Rented</option>
                        </select>
                        <Badge status={p.status} className="hidden sm:inline-flex" />
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <Eye className="h-3.5 w-3.5" /> {p.viewsCount || 0}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          to={`/agent/properties/edit/${p._id}`}
                          className="rounded-lg border border-slate-200 p-2 text-navy-700 hover:bg-navy-50"
                          title="Edit"
                        >
                          <Edit3 className="h-4 w-4" />
                        </Link>
                        <button
                          onClick={() => handleDelete(p._id, p.title)}
                          className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                          title="Delete"
                        >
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

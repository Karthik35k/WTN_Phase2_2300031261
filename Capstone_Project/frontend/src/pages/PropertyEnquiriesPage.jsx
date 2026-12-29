import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Phone, Mail, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatDateTime } from '../utils/format';
import LoadingSpinner from '../components/LoadingSpinner';
import Badge from '../components/Badge';

export default function PropertyEnquiriesPage() {
  const { user } = useAuth();
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [noteDrafts, setNoteDrafts] = useState({});

  const load = () => {
    setLoading(true);
    const params = statusFilter ? { status: statusFilter } : {};
    api
      .get('/enquiries/my', { params })
      .then((res) => setEnquiries(res.data.data || []))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(load, [statusFilter]);

  const updateStatus = async (id, status) => {
    try {
      const res = await api.patch(`/enquiries/${id}/status`, {
        status,
        agentNotes: noteDrafts[id],
      });
      setEnquiries((prev) => prev.map((e) => (e._id === id ? res.data.data : e)));
      toast.success(`Enquiry marked as ${status}`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const canManage = user?.role === 'agent' || user?.role === 'admin';

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-navy-900">
            <MessageSquare className="h-6 w-6 text-brand-500" /> Property Enquiries
          </h1>
          <p className="text-sm text-slate-500">
            {canManage
              ? 'Review incoming enquiries for your properties and update their status.'
              : 'Track the status of enquiries you have submitted to property agents.'}
          </p>
        </div>

        <select
          className="input-field sm:w-48"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Contacted">Contacted</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading enquiries..." />
      ) : enquiries.length === 0 ? (
        <div className="card p-12 text-center">
          <MessageSquare className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-lg font-bold text-navy-900">No enquiries found</p>
          <p className="mt-1 text-sm text-slate-500">
            {canManage ? 'When customers enquire about your properties, they will appear here.' : 'Browse properties and submit an enquiry to connect with agents.'}
          </p>
          {!canManage && (
            <Link to="/properties" className="btn-primary mt-5">
              Browse Properties
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {enquiries.map((e) => (
            <div key={e._id} className="card p-5">
              <div className="flex flex-col justify-between gap-4 lg:flex-row">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge status={e.status} />
                    <span className="text-xs text-slate-400">{formatDateTime(e.createdAt)}</span>
                  </div>
                  <Link
                    to={`/properties/${e.property?._id}`}
                    className="block text-lg font-bold text-navy-900 hover:text-brand-600"
                  >
                    {e.property?.title || 'Property'}
                  </Link>
                  {e.property?.location?.city && (
                    <p className="flex items-center gap-1 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5" /> {e.property.location.locality}, {e.property.location.city}
                    </p>
                  )}
                  <div className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                    <p className="italic">"{e.message}"</p>
                  </div>
                  <div className="flex flex-wrap gap-4 text-xs font-medium text-slate-600">
                    <span><strong>From:</strong> {e.customerName}</span>
                    <span className="inline-flex items-center gap-1">
                      <Mail className="h-3.5 w-3.5 text-brand-500" /> {e.customerEmail}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Phone className="h-3.5 w-3.5 text-brand-500" /> {e.customerPhone}
                    </span>
                  </div>
                  {e.agentNotes && (
                    <p className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs text-sky-900">
                      <strong>Agent Note:</strong> {e.agentNotes}
                    </p>
                  )}
                </div>

                {canManage && (
                  <div className="flex shrink-0 flex-col gap-2 lg:w-64">
                    <input
                      type="text"
                      className="input-field py-2 text-xs"
                      placeholder="Add optional follow-up note..."
                      value={noteDrafts[e._id] ?? e.agentNotes ?? ''}
                      onChange={(ev) => setNoteDrafts((d) => ({ ...d, [e._id]: ev.target.value }))}
                    />
                    <div className="grid grid-cols-3 gap-1.5">
                      {['Pending', 'Contacted', 'Completed'].map((st) => (
                        <button
                          key={st}
                          onClick={() => updateStatus(e._id, st)}
                          className={`rounded-lg border px-2 py-1.5 text-xs font-bold transition ${
                            e.status === st
                              ? 'border-navy-900 bg-navy-900 text-white'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

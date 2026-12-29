import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, MapPin, Check, X, RefreshCw, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import Badge from '../components/Badge';

const SLOTS = ['09:30 AM', '11:00 AM', '12:30 PM', '02:00 PM', '03:30 PM', '05:00 PM', '06:30 PM'];

export default function MyScheduledVisitsPage() {
  const { user } = useAuth();
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('All');
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleForm, setRescheduleForm] = useState({ visitDate: '', visitTime: '11:00 AM', agentMessage: '' });

  const canManage = user?.role === 'agent' || user?.role === 'admin';

  const load = () => {
    setLoading(true);
    api
      .get('/visits/my', { params: filterStatus !== 'All' ? { status: filterStatus } : {} })
      .then((res) => setVisits(res.data.data || []))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(load, [filterStatus]);

  const updateVisit = async (id, payload) => {
    try {
      const res = await api.patch(`/visits/${id}/status`, payload);
      setVisits((prev) => prev.map((v) => (v._id === id ? res.data.data : v)));
      toast.success(res.data.message);
      setRescheduleTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-navy-900">
            <CalendarClock className="h-6 w-6 text-brand-500" /> My Scheduled Site Visits
          </h1>
          <p className="text-sm text-slate-500">
            {canManage
              ? 'Approve, reject, or reschedule customer visit requests with instant notifications.'
              : 'Track your upcoming and past site visit requests and confirmations.'}
          </p>
        </div>

        <select className="input-field sm:w-48" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rescheduled">Rescheduled</option>
          <option value="Rejected">Rejected</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading scheduled visits..." />
      ) : visits.length === 0 ? (
        <div className="card p-12 text-center">
          <CalendarClock className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-lg font-bold text-navy-900">No scheduled site visits</p>
          <p className="mt-1 text-sm text-slate-500">
            {canManage ? 'Incoming customer visit requests will show up here.' : 'Open any property to schedule your first site visit.'}
          </p>
          {!canManage && (
            <Link to="/properties" className="btn-primary mt-5">
              Find Properties
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {visits.map((v) => (
            <div key={v._id} className="card p-5">
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge status={v.status} />
                    <span className="inline-flex items-center gap-1 rounded-md bg-navy-50 px-2.5 py-0.5 text-xs font-bold text-navy-900">
                      <Clock className="h-3.5 w-3.5 text-brand-500" /> {v.visitDate} • {v.visitTime}
                    </span>
                  </div>
                  <Link
                    to={`/properties/${v.property?._id}`}
                    className="block text-lg font-bold text-navy-900 hover:text-brand-600"
                  >
                    {v.property?.title || 'Property'}
                  </Link>
                  {v.property?.location?.city && (
                    <p className="flex items-center gap-1 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5" /> {v.property.location.locality}, {v.property.location.city}
                    </p>
                  )}
                  <p className="text-xs text-slate-600">
                    {canManage ? (
                      <>
                        <strong>Customer:</strong> {v.customerSnapshot?.name} ({v.customerSnapshot?.email}
                        {v.customerSnapshot?.phone ? ` • ${v.customerSnapshot.phone}` : ''})
                      </>
                    ) : (
                      <>
                        <strong>Agent:</strong> {v.property?.agentSnapshot?.name || 'Assigned Agent'}{' '}
                        {v.property?.agentSnapshot?.phone ? `• ${v.property.agentSnapshot.phone}` : ''}
                      </>
                    )}
                  </p>
                  {v.notes && <p className="text-xs italic text-slate-500">Note: "{v.notes}"</p>}
                  {v.agentMessage && (
                    <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs text-emerald-900">
                      <strong>Agent Message:</strong> {v.agentMessage}
                    </p>
                  )}
                  {v.rescheduledFrom?.visitDate && (
                    <p className="text-[11px] text-indigo-600">
                      Rescheduled from {v.rescheduledFrom.visitDate} at {v.rescheduledFrom.visitTime}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {canManage && ['Pending', 'Rescheduled'].includes(v.status) && (
                    <>
                      <button
                        onClick={() => updateVisit(v._id, { status: 'Approved', agentMessage: 'Visit confirmed! Looking forward to meeting you.' })}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        <Check className="h-4 w-4" /> Approve
                      </button>
                      <button
                        onClick={() => {
                          setRescheduleTarget(v);
                          setRescheduleForm({ visitDate: v.visitDate, visitTime: v.visitTime, agentMessage: '' });
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                      >
                        <RefreshCw className="h-4 w-4" /> Reschedule
                      </button>
                      <button
                        onClick={() => updateVisit(v._id, { status: 'Rejected', agentMessage: 'Sorry, this slot is unavailable.' })}
                        className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-700"
                      >
                        <X className="h-4 w-4" /> Reject
                      </button>
                    </>
                  )}
                  {canManage && v.status === 'Approved' && (
                    <button
                      onClick={() => updateVisit(v._id, { status: 'Completed', agentMessage: 'Thanks for visiting!' })}
                      className="btn-navy text-xs py-2"
                    >
                      Mark Completed
                    </button>
                  )}
                  {!canManage && ['Pending', 'Approved', 'Rescheduled'].includes(v.status) && (
                    <button
                      onClick={() => updateVisit(v._id, { status: 'Cancelled' })}
                      className="rounded-lg border border-rose-200 px-3.5 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50"
                    >
                      Cancel Visit
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="card w-full max-w-md p-6">
            <h3 className="text-lg font-bold text-navy-900">Reschedule Site Visit</h3>
            <p className="mt-1 text-xs text-slate-500">{rescheduleTarget.property?.title}</p>
            <div className="mt-4 space-y-3">
              <div>
                <label className="label-text">New Date</label>
                <input
                  type="date"
                  className="input-field"
                  value={rescheduleForm.visitDate}
                  onChange={(e) => setRescheduleForm({ ...rescheduleForm, visitDate: e.target.value })}
                />
              </div>
              <div>
                <label className="label-text">New Time Slot</label>
                <select
                  className="input-field"
                  value={rescheduleForm.visitTime}
                  onChange={(e) => setRescheduleForm({ ...rescheduleForm, visitTime: e.target.value })}
                >
                  {SLOTS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label-text">Message to Customer</label>
                <textarea
                  rows={2}
                  className="input-field"
                  placeholder="Proposing a better time slot..."
                  value={rescheduleForm.agentMessage}
                  onChange={(e) => setRescheduleForm({ ...rescheduleForm, agentMessage: e.target.value })}
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setRescheduleTarget(null)} className="btn-outline">
                Cancel
              </button>
              <button
                onClick={() => updateVisit(rescheduleTarget._id, { status: 'Rescheduled', ...rescheduleForm })}
                className="btn-primary"
              >
                Save New Slot
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

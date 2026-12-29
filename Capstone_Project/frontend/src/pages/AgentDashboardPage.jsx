import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Building2, MessageSquare, CalendarClock, PlusCircle, Check, X, Eye } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell } from 'recharts';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import Badge from '../components/Badge';

const COLORS = ['#0f2744', '#f97316', '#10b981', '#6366f1'];

export default function AgentDashboardPage() {
  const { user } = useAuth();
  const [listings, setListings] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    Promise.all([api.get('/properties/my-listings'), api.get('/enquiries/my'), api.get('/visits/my')])
      .then(([l, e, v]) => {
        setListings(l.data.data || []);
        setEnquiries(e.data.data || []);
        setVisits(v.data.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const quickVisitAction = async (id, status) => {
    try {
      const res = await api.patch(`/visits/${id}/status`, {
        status,
        agentMessage: status === 'Approved' ? 'Confirmed by agent! See you soon.' : 'Slot unavailable.',
      });
      setVisits((prev) => prev.map((v) => (v._id === id ? res.data.data : v)));
      toast.success(`Visit ${status.toLowerCase()}`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <LoadingSpinner fullPage label="Loading agent dashboard..." />;

  const totalViews = listings.reduce((acc, p) => acc + (p.viewsCount || 0), 0);
  const pendingVisits = visits.filter((v) => v.status === 'Pending');
  const typeCounts = ['Apartment', 'Villa', 'Independent House', 'Plot'].map((t) => ({
    name: t,
    count: listings.filter((p) => p.propertyType === t).length,
  }));
  const statusPie = [
    { name: 'Available', value: listings.filter((p) => p.status === 'Available').length },
    { name: 'Sold', value: listings.filter((p) => p.status === 'Sold').length },
    { name: 'Rented', value: listings.filter((p) => p.status === 'Rented').length },
  ].filter((i) => i.value > 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-r from-navy-900 to-navy-700 p-6 text-white sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-300">
            Agent Dashboard {user?.agencyName ? `• ${user.agencyName}` : ''}
          </p>
          <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">Hello, {user?.name}</h1>
          <p className="mt-1 text-sm text-slate-200">Monitor listings, respond to enquiries, and manage site visit approvals.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/agent/listings" className="rounded-lg border border-white/25 px-4 py-2 text-sm font-semibold hover:bg-white/10">
            My Listings
          </Link>
          <Link to="/agent/properties/new" className="btn-primary">
            <PlusCircle className="h-4 w-4" /> Post Property
          </Link>
        </div>
      </div>

      {/* KPIs */}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Active Listings', value: listings.length, icon: Building2, color: 'bg-navy-50 text-navy-900' },
          { label: 'Total Views', value: totalViews, icon: Eye, color: 'bg-indigo-50 text-indigo-600' },
          { label: 'Enquiries Received', value: enquiries.length, icon: MessageSquare, color: 'bg-sky-50 text-sky-600' },
          { label: 'Pending Visits', value: pendingVisits.length, icon: CalendarClock, color: 'bg-brand-50 text-brand-600' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card flex items-center gap-4 p-5">
            <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${color}`}>
              <Icon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-navy-900">{value}</p>
              <p className="text-xs font-medium text-slate-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="mb-4 text-base font-bold text-navy-900">Listings by Property Type</h2>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={typeCounts}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#0f2744" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card p-5">
          <h2 className="mb-4 text-base font-bold text-navy-900">Portfolio Availability</h2>
          <div className="h-60">
            {statusPie.length === 0 ? (
              <p className="flex h-full items-center justify-center text-sm text-slate-400">No properties yet</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusPie} dataKey="value" nameKey="name" outerRadius={85} label>
                    {statusPie.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Action Queues */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-navy-900">Site Visit Requests</h2>
            <Link to="/visits" className="text-xs font-bold text-brand-600 hover:underline">Manage All</Link>
          </div>
          {visits.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">No site visits yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {visits.slice(0, 5).map((v) => (
                <div key={v._id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div>
                    <p className="font-semibold text-navy-900">{v.property?.title || 'Property'}</p>
                    <p className="text-xs text-slate-500">
                      {v.customerSnapshot?.name} • {v.visitDate} at {v.visitTime}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {v.status === 'Pending' ? (
                      <>
                        <button
                          onClick={() => quickVisitAction(v._id, 'Approved')}
                          className="rounded-lg bg-emerald-600 p-1.5 text-white hover:bg-emerald-700"
                          title="Approve"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => quickVisitAction(v._id, 'Rejected')}
                          className="rounded-lg bg-rose-600 p-1.5 text-white hover:bg-rose-700"
                          title="Reject"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </>
                    ) : (
                      <Badge status={v.status} />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-navy-900">Latest Enquiries</h2>
            <Link to="/enquiries" className="text-xs font-bold text-brand-600 hover:underline">Manage All</Link>
          </div>
          {enquiries.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">No enquiries received yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {enquiries.slice(0, 5).map((e) => (
                <div key={e._id} className="flex items-center justify-between gap-2 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-navy-900">{e.customerName}</p>
                    <p className="truncate text-xs text-slate-500">{e.property?.title}</p>
                  </div>
                  <Badge status={e.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

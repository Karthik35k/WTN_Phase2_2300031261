import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Briefcase,
  Building2,
  Home,
  KeyRound,
  MessageSquare,
  CalendarClock,
  Activity,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';
import { formatDateTime } from '../utils/format';
import LoadingSpinner from '../components/LoadingSpinner';

const COLORS = ['#0f2744', '#f97316', '#10b981', '#6366f1', '#eab308'];

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/overview')
      .then((res) => setData(res.data.data))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner fullPage label="Aggregating statistics from all microservices..." />;
  if (!data) return <div className="p-12 text-center text-slate-600">Unable to load admin overview.</div>;

  const { users, properties, enquiries, visits, recentActivities } = data;

  const kpis = [
    { label: 'Total Customers', value: users.totalCustomers, icon: Users, color: 'bg-sky-50 text-sky-600' },
    { label: 'Registered Agents', value: users.totalAgents, icon: Briefcase, color: 'bg-indigo-50 text-indigo-600' },
    { label: 'Total Properties', value: properties.totalProperties, icon: Building2, color: 'bg-navy-50 text-navy-900' },
    { label: 'Available for Sale', value: properties.availableSale, icon: Home, color: 'bg-emerald-50 text-emerald-600' },
    { label: 'Available for Rent', value: properties.availableRent, icon: KeyRound, color: 'bg-brand-50 text-brand-600' },
    { label: 'Total Enquiries', value: enquiries.totalEnquiries, icon: MessageSquare, color: 'bg-purple-50 text-purple-600' },
    { label: 'Scheduled Site Visits', value: visits.totalVisits, icon: CalendarClock, color: 'bg-amber-50 text-amber-600' },
  ];

  const userRoleChart = [
    { name: 'Customers', value: users.totalCustomers },
    { name: 'Agents', value: users.totalAgents },
    { name: 'Admins', value: users.totalAdmins },
  ];

  const saleRentChart = [
    { name: 'For Sale', available: properties.availableSale, closed: properties.soldCount },
    { name: 'For Rent', available: properties.availableRent, closed: properties.rentedCount },
  ];

  const engagementChart = [
    { name: 'Enq Pending', count: enquiries.pending },
    { name: 'Enq Contacted', count: enquiries.contacted },
    { name: 'Enq Done', count: enquiries.completed },
    { name: 'Visit Pending', count: visits.pending },
    { name: 'Visit Approved', count: visits.approved },
    { name: 'Visit Rejected', count: visits.rejected },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-r from-navy-950 to-navy-800 p-6 text-white sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-400">Admin Command Center</p>
          <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">Platform Analytics & Management</h1>
          <p className="mt-1 text-sm text-slate-300">Live metrics aggregated via REST from Auth, User, Property, Enquiry & Visit services.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/users" className="btn-outline border-white/25 bg-white/10 text-white hover:bg-white/20">
            Manage Users
          </Link>
          <Link to="/admin/properties" className="btn-primary">
            Manage Properties
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-7">
        {kpis.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card p-4">
            <div className={`mb-2 inline-flex h-10 w-10 items-center justify-center rounded-lg ${color}`}>
              <Icon className="h-5 w-5" />
            </div>
            <p className="text-2xl font-extrabold text-navy-900">{value}</p>
            <p className="text-xs font-medium text-slate-500">{label}</p>
          </div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card p-5">
          <h2 className="mb-4 text-base font-bold text-navy-900">Properties by Type</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={properties.byType} dataKey="count" nameKey="name" outerRadius={80} label>
                  {properties.byType.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5">
          <h2 className="mb-4 text-base font-bold text-navy-900">Sale vs Rent Inventory</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={saleRentChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Bar dataKey="available" name="Available" fill="#0f2744" radius={[6, 6, 0, 0]} />
                <Bar dataKey="closed" name="Sold / Rented" fill="#f97316" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5">
          <h2 className="mb-4 text-base font-bold text-navy-900">Users by Role</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={userRoleChart} dataKey="value" nameKey="name" innerRadius={45} outerRadius={80} label>
                  {userRoleChart.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Row 2 + Recent Activities */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <h2 className="mb-4 text-base font-bold text-navy-900">Enquiries & Site Visits Breakdown</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={engagementChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#f97316" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <h3 className="mb-3 mt-6 text-sm font-bold text-navy-900">Top Cities by Listings</h3>
          <div className="flex flex-wrap gap-2">
            {(properties.byCity || []).map((c) => (
              <span key={c.name} className="rounded-lg bg-navy-50 px-3 py-1.5 text-xs font-bold text-navy-900">
                {c.name}: {c.count}
              </span>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-navy-900">
            <Activity className="h-4 w-4 text-brand-500" /> Recent Activities
          </h2>
          <div className="max-h-96 space-y-3 overflow-y-auto pr-1">
            {(recentActivities || []).map((a, idx) => (
              <div key={idx} className="rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs">
                <p className="font-bold text-navy-900">{a.title}</p>
                <p className="text-slate-600">{a.subtitle}</p>
                <p className="mt-1 text-[10px] text-slate-400">{formatDateTime(a.timestamp)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

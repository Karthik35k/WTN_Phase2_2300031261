import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, CalendarClock, Heart, Bell, UserCog, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatDateTime } from '../utils/format';
import PropertyCard from '../components/PropertyCard';
import LoadingSpinner from '../components/LoadingSpinner';
import Badge from '../components/Badge';

export default function CustomerDashboardPage() {
  const { user, updateUserLocal } = useAuth();
  const [enquiries, setEnquiries] = useState([]);
  const [visits, setVisits] = useState([]);
  const [saved, setSaved] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    bio: user?.bio || '',
    city: user?.address?.city || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get('/enquiries/my'),
      api.get('/visits/my'),
      api.get('/users/saved-properties'),
      api.get('/notifications?limit=6'),
    ])
      .then(([e, v, s, n]) => {
        setEnquiries(e.data.data || []);
        setVisits(v.data.data || []);
        setSaved(s.data.data || []);
        setNotifications(n.data.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const saveProfile = async (ev) => {
    ev.preventDefault();
    setSavingProfile(true);
    try {
      const res = await api.put('/users/profile', {
        name: profileForm.name,
        phone: profileForm.phone,
        bio: profileForm.bio,
        address: { ...user?.address, city: profileForm.city },
      });
      updateUserLocal(res.data.data);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingProfile(false);
    }
  };

  if (loading) return <LoadingSpinner fullPage label="Loading your dashboard..." />;

  const confirmedVisits = visits.filter((v) => v.status === 'Approved').length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-r from-navy-900 to-navy-700 p-6 text-white sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-300">Customer Dashboard</p>
          <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">Welcome, {user?.name}</h1>
          <p className="mt-1 text-sm text-slate-200">Track enquiries, confirmed site visits, saved homes, and notifications.</p>
        </div>
        <Link to="/properties?city=Vijayawada&bhk=2" className="btn-primary">
          <Search className="h-4 w-4" /> Explore 2BHK Homes
        </Link>
      </div>

      {/* KPIs */}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'My Enquiries', value: enquiries.length, icon: MessageSquare, color: 'text-sky-600 bg-sky-50' },
          { label: 'Scheduled Visits', value: visits.length, icon: CalendarClock, color: 'text-brand-600 bg-brand-50' },
          { label: 'Confirmed Visits', value: confirmedVisits, icon: CalendarClock, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Saved Properties', value: saved.length, icon: Heart, color: 'text-rose-600 bg-rose-50' },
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Visits & Enquiries */}
        <div className="space-y-6 lg:col-span-2">
          <div className="card p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-navy-900">Upcoming & Recent Site Visits</h2>
              <Link to="/visits" className="text-xs font-bold text-brand-600 hover:underline">View All</Link>
            </div>
            {visits.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">No site visits scheduled yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {visits.slice(0, 4).map((v) => (
                  <div key={v._id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                    <div>
                      <Link to={`/properties/${v.property?._id}`} className="font-semibold text-navy-900 hover:text-brand-600">
                        {v.property?.title || 'Property'}
                      </Link>
                      <p className="text-xs text-slate-500">{v.visitDate} • {v.visitTime}</p>
                    </div>
                    <Badge status={v.status} />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-navy-900">Recent Enquiries</h2>
              <Link to="/enquiries" className="text-xs font-bold text-brand-600 hover:underline">View All</Link>
            </div>
            {enquiries.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">No enquiries submitted yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {enquiries.slice(0, 4).map((e) => (
                  <div key={e._id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                    <div>
                      <Link to={`/properties/${e.property?._id}`} className="font-semibold text-navy-900 hover:text-brand-600">
                        {e.property?.title || 'Property'}
                      </Link>
                      <p className="line-clamp-1 text-xs text-slate-500">{e.message}</p>
                    </div>
                    <Badge status={e.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Notifications + Profile */}
        <div className="space-y-6">
          <div className="card p-5">
            <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-navy-900">
              <Bell className="h-4 w-4 text-brand-500" /> Recent Alerts
            </h2>
            {notifications.length === 0 ? (
              <p className="py-4 text-center text-xs text-slate-500">No alerts yet.</p>
            ) : (
              <div className="space-y-3">
                {notifications.map((n) => (
                  <div key={n._id} className={`rounded-lg border p-3 text-xs ${n.isRead ? 'border-slate-100 bg-slate-50' : 'border-brand-200 bg-brand-50/40'}`}>
                    <p className="font-bold text-navy-900">{n.title}</p>
                    <p className="mt-0.5 text-slate-600">{n.message}</p>
                    <p className="mt-1 text-[10px] text-slate-400">{formatDateTime(n.createdAt)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={saveProfile} className="card space-y-3 p-5">
            <h2 className="flex items-center gap-2 text-base font-bold text-navy-900">
              <UserCog className="h-4 w-4 text-brand-500" /> Profile Settings
            </h2>
            <div>
              <label className="label-text">Name</label>
              <input className="input-field py-2" value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} />
            </div>
            <div>
              <label className="label-text">Phone</label>
              <input className="input-field py-2" value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} />
            </div>
            <div>
              <label className="label-text">City</label>
              <input className="input-field py-2" value={profileForm.city} onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })} />
            </div>
            <button type="submit" disabled={savingProfile} className="btn-navy w-full py-2">
              {savingProfile ? 'Saving...' : 'Update Profile'}
            </button>
          </form>
        </div>
      </div>

      {/* Saved Properties */}
      {saved.length > 0 && (
        <div className="mt-8">
          <h2 className="mb-4 text-xl font-bold text-navy-900">Saved Properties</h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {saved.map((p) => (
              <PropertyCard key={p._id} property={p} saved />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Briefcase, Building2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';

export default function AgentRegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    agencyName: '',
    licenseNumber: '',
    experienceYears: '',
    city: 'Vijayawada',
    password: '',
    confirmPassword: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setSubmitting(true);
    try {
      await register({
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
        role: 'agent',
        agencyName: form.agencyName,
        licenseNumber: form.licenseNumber,
        experienceYears: Number(form.experienceYears || 0),
        address: { city: form.city },
      });
      toast.success('Agent account created! Start listing properties.');
      navigate('/dashboard/agent');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-5xl items-center px-4 py-12">
      <div className="grid w-full grid-cols-1 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card md:grid-cols-5">
        <div className="flex flex-col justify-between bg-gradient-to-b from-navy-900 to-navy-950 p-8 text-white md:col-span-2">
          <div>
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500">
              <Building2 className="h-6 w-6 text-white" />
            </div>
            <h2 className="mt-5 text-2xl font-extrabold">Partner as Agent / Owner</h2>
            <p className="mt-2 text-sm text-slate-300">
              Publish properties with multi-photo galleries, manage customer enquiries, approve or reschedule site visits, and monitor analytics.
            </p>
          </div>
          <div className="mt-8 border-t border-white/15 pt-5 text-sm text-slate-300">
            Looking to buy or rent a home?{' '}
            <Link to="/register/customer" className="font-bold text-brand-400 hover:underline">
              Customer Signup
            </Link>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-8 md:col-span-3">
          <div className="flex items-center gap-2 text-navy-900">
            <Briefcase className="h-5 w-5 text-brand-500" />
            <h1 className="text-xl font-bold">Agent / Property Owner Registration</h1>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Full Name *</label>
              <input type="text" required className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="label-text">Agency / Company</label>
              <input
                type="text"
                className="input-field"
                placeholder="Krishna Valley Estates"
                value={form.agencyName}
                onChange={(e) => setForm({ ...form, agencyName: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">Email Address *</label>
              <input type="email" required className="input-field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="label-text">Phone Number *</label>
              <input type="tel" required className="input-field" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div>
              <label className="label-text">RERA / License No.</label>
              <input type="text" className="input-field" placeholder="AP-RERA-2026-..." value={form.licenseNumber} onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })} />
            </div>
            <div>
              <label className="label-text">Experience (Years)</label>
              <input type="number" min="0" className="input-field" value={form.experienceYears} onChange={(e) => setForm({ ...form, experienceYears: e.target.value })} />
            </div>
            <div>
              <label className="label-text">Password *</label>
              <input type="password" required minLength={6} className="input-field" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
            <div>
              <label className="label-text">Confirm Password *</label>
              <input type="password" required minLength={6} className="input-field" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} />
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
            {submitting ? 'Creating Agent Account...' : 'Register as Agent / Owner'}
          </button>
          <p className="text-center text-sm text-slate-600">
            Already registered?{' '}
            <Link to="/login" className="font-bold text-navy-900 hover:text-brand-600">
              Sign In
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

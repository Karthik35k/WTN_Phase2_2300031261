import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, Building2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';

export default function CustomerRegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    city: '',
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
        role: 'customer',
        address: { city: form.city },
      });
      toast.success('Customer account created successfully!');
      navigate('/properties');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-5xl items-center px-4 py-12">
      <div className="grid w-full grid-cols-1 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card md:grid-cols-5">
        <div className="flex flex-col justify-between bg-navy-900 p-8 text-white md:col-span-2">
          <div>
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500">
              <Building2 className="h-6 w-6 text-white" />
            </div>
            <h2 className="mt-5 text-2xl font-extrabold">Create Customer Account</h2>
            <p className="mt-2 text-sm text-slate-300">
              Save favorite properties, send instant enquiries to agents, and schedule site visits with live confirmation updates.
            </p>
          </div>
          <div className="mt-8 border-t border-white/15 pt-5 text-sm text-slate-300">
            Are you a property owner or agent?{' '}
            <Link to="/register/agent" className="font-bold text-brand-400 hover:underline">
              Register as Agent
            </Link>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-8 md:col-span-3">
          <div className="flex items-center gap-2 text-navy-900">
            <UserPlus className="h-5 w-5 text-brand-500" />
            <h1 className="text-xl font-bold">Customer Registration</h1>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label-text">Full Name *</label>
              <input
                type="text"
                required
                className="input-field"
                placeholder="Karthik Nair"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">Email Address *</label>
              <input
                type="email"
                required
                className="input-field"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">Phone Number *</label>
              <input
                type="tel"
                required
                className="input-field"
                placeholder="+91 98765 43210"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">Password *</label>
              <input
                type="password"
                required
                minLength={6}
                className="input-field"
                placeholder="Min 6 characters"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">Confirm Password *</label>
              <input
                type="password"
                required
                minLength={6}
                className="input-field"
                placeholder="Re-enter password"
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label-text">Preferred City</label>
              <input
                type="text"
                className="input-field"
                placeholder="e.g. Vijayawada"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
            {submitting ? 'Creating Account...' : 'Register as Customer'}
          </button>
          <p className="text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-navy-900 hover:text-brand-600">
              Sign In
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

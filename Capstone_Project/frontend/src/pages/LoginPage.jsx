import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogIn, Building2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';

const DEMO_ACCOUNTS = [
  { label: 'Customer', email: 'karthik.customer@estatehub.com', pass: 'Customer@123' },
  { label: 'Agent', email: 'ramesh.agent@estatehub.com', pass: 'Agent@123' },
  { label: 'Admin', email: 'admin@estatehub.com', pass: 'Admin@123' },
];

export default function LoginPage() {
  const { login, getDashboardPath } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = await login(email, password);
      toast.success(`Welcome back, ${user.name}!`);
      const redirectTo = location.state?.from || getDashboardPath(user.role);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-4xl items-center px-4 py-12">
      <div className="grid w-full grid-cols-1 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card md:grid-cols-2">
        <div className="flex flex-col justify-between bg-navy-900 p-8 text-white">
          <div>
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500">
              <Building2 className="h-6 w-6 text-white" />
            </div>
            <h2 className="mt-5 text-3xl font-extrabold">Welcome Back to EstateHub</h2>
            <p className="mt-3 text-sm text-slate-300">
              Access your personalized dashboard to manage property listings, track enquiries, schedule site visits, or administer the platform.
            </p>
          </div>

          <div className="mt-8 rounded-xl border border-white/15 bg-white/5 p-4">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-brand-300">Quick Demo Accounts</p>
            <div className="flex flex-wrap gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.label}
                  type="button"
                  onClick={() => {
                    setEmail(acc.email);
                    setPassword(acc.pass);
                  }}
                  className="rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold hover:bg-brand-500 hover:border-brand-500 transition"
                >
                  Fill {acc.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-8">
          <div className="flex items-center gap-2 text-navy-900">
            <LogIn className="h-5 w-5 text-brand-500" />
            <h1 className="text-2xl font-bold">Sign In</h1>
          </div>

          <div>
            <label className="label-text">Email Address</label>
            <input
              type="email"
              required
              className="input-field"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label className="label-text">Password</label>
            <input
              type="password"
              required
              className="input-field"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
            {submitting ? 'Signing In...' : 'Login'}
          </button>

          <div className="space-y-2 border-t border-slate-100 pt-4 text-center text-sm text-slate-600">
            <p>
              New Customer?{' '}
              <Link to="/register/customer" className="font-bold text-navy-900 hover:text-brand-600">
                Create Account
              </Link>
            </p>
            <p>
              Property Agent / Owner?{' '}
              <Link to="/register/agent" className="font-bold text-brand-600 hover:underline">
                Register as Agent
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}

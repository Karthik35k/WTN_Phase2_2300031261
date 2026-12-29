import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  ShieldCheck,
  CalendarClock,
  Building2,
  ArrowRight,
  Home,
  KeyRound,
  MessageSquare,
  CheckCircle2,
} from 'lucide-react';
import api from '../services/api';
import PropertyCard from '../components/PropertyCard';
import LoadingSpinner from '../components/LoadingSpinner';

const POPULAR_CITIES = [
  {
    name: 'Vijayawada',
    subtitle: '2BHK & Gated Communities',
    img: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Hyderabad',
    subtitle: 'IT Corridor & Luxury Villas',
    img: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=600&q=80',
  },
  {
    name: 'Visakhapatnam',
    subtitle: 'Coastal Homes & Apartments',
    img: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80',
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('buy');
  const [city, setCity] = useState('Vijayawada');
  const [bhk, setBhk] = useState('2');
  const [propertyType, setPropertyType] = useState('Apartment');
  const [q, setQ] = useState('');
  const [buyProps, setBuyProps] = useState([]);
  const [rentProps, setRentProps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/search?listingType=buy&limit=3&sort=popular'),
      api.get('/search?listingType=rent&limit=3&sort=latest'),
    ])
      .then(([b, r]) => {
        setBuyProps(b.data.data || []);
        setRentProps(r.data.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (tab) params.set('listingType', tab);
    if (city) params.set('city', city);
    if (bhk) params.set('bhk', bhk);
    if (propertyType) params.set('propertyType', propertyType);
    if (q) params.set('q', q);
    navigate(`/properties?${params.toString()}`);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-navy-950 text-white">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1800&q=80')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-navy-950/95 via-navy-900/90 to-navy-800/80" />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-400/40 bg-brand-500/15 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-brand-300">
              <ShieldCheck className="h-3.5 w-3.5" /> Verified Real Estate Platform
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Find Your Dream <span className="text-brand-400">Home</span> Across India
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base text-slate-200 sm:text-lg">
              Search apartments, villas, independent houses, and plots. Connect directly with verified agents, submit enquiries, and book site visits effortlessly.
            </p>
          </div>

          {/* Search Box */}
          <div className="mx-auto mt-10 max-w-4xl overflow-hidden rounded-2xl bg-white p-2 text-slate-800 shadow-2xl">
            <div className="flex gap-1 border-b border-slate-100 px-2 pb-2 pt-1">
              {[
                { key: 'buy', label: 'Buy Property', icon: Home },
                { key: 'rent', label: 'Rent Property', icon: KeyRound },
              ].map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  className={`inline-flex items-center gap-2 rounded-lg px-5 py-2 text-sm font-bold transition ${
                    tab === key
                      ? 'bg-navy-900 text-white shadow'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="h-4 w-4" /> {label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSearch} className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-slate-500">City</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="Vijayawada"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-slate-500">Property Type</label>
                <select className="input-field" value={propertyType} onChange={(e) => setPropertyType(e.target.value)}>
                  <option value="">All Types</option>
                  <option value="Apartment">Apartment</option>
                  <option value="Villa">Villa</option>
                  <option value="Independent House">Independent House</option>
                  <option value="Plot">Plot</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-slate-500">BHK</label>
                <select className="input-field" value={bhk} onChange={(e) => setBhk(e.target.value)}>
                  <option value="">Any BHK</option>
                  <option value="1">1 BHK</option>
                  <option value="2">2 BHK</option>
                  <option value="3">3 BHK</option>
                  <option value="4">4+ BHK</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-slate-500">Locality / Keyword</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="Benz Circle..."
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                />
              </div>
              <div className="flex items-end">
                <button type="submit" className="btn-primary w-full py-2.5">
                  <Search className="h-4 w-4" /> Search
                </button>
              </div>
            </form>
          </div>

          {/* Quick Shortcuts */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="text-slate-300">Popular:</span>
            <Link
              to="/properties?city=Vijayawada&bhk=2&propertyType=Apartment"
              className="rounded-full border border-white/20 bg-white/10 px-3 py-1 font-medium hover:bg-brand-500 hover:border-brand-500 transition"
            >
              2BHK in Vijayawada
            </Link>
            <Link
              to="/buy?propertyType=Villa"
              className="rounded-full border border-white/20 bg-white/10 px-3 py-1 font-medium hover:bg-brand-500 hover:border-brand-500 transition"
            >
              Luxury Villas
            </Link>
            <Link
              to="/rent?city=Hyderabad"
              className="rounded-full border border-white/20 bg-white/10 px-3 py-1 font-medium hover:bg-brand-500 hover:border-brand-500 transition"
            >
              Rent in Hyderabad
            </Link>
            <Link
              to="/buy?propertyType=Plot"
              className="rounded-full border border-white/20 bg-white/10 px-3 py-1 font-medium hover:bg-brand-500 hover:border-brand-500 transition"
            >
              Residential Plots
            </Link>
          </div>
        </div>
      </section>

      {/* Buy Section */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Properties for Sale</p>
            <h2 className="mt-1 text-2xl font-extrabold text-navy-900 sm:text-3xl">Featured Homes to Buy</h2>
          </div>
          <Link to="/buy" className="inline-flex items-center gap-1.5 text-sm font-bold text-navy-900 hover:text-brand-600">
            View All Sale Listings <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {loading ? (
          <LoadingSpinner label="Loading featured homes..." />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {buyProps.map((p) => (
              <PropertyCard key={p._id} property={p} />
            ))}
          </div>
        )}
      </section>

      {/* Rent Section */}
      <section className="bg-slate-100/80 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Monthly Rentals</p>
              <h2 className="mt-1 text-2xl font-extrabold text-navy-900 sm:text-3xl">Ready-to-Move Rentals</h2>
            </div>
            <Link to="/rent" className="inline-flex items-center gap-1.5 text-sm font-bold text-navy-900 hover:text-brand-600">
              View All Rentals <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {loading ? (
            <LoadingSpinner label="Loading rental properties..." />
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {rentProps.map((p) => (
                <PropertyCard key={p._id} property={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Popular Cities */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Explore Cities</p>
          <h2 className="mt-1 text-2xl font-extrabold text-navy-900 sm:text-3xl">Browse by Prime Locations</h2>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {POPULAR_CITIES.map((c) => (
            <Link
              key={c.name}
              to={`/properties?city=${encodeURIComponent(c.name)}`}
              className="group relative h-60 overflow-hidden rounded-2xl shadow-card"
            >
              <img
                src={c.img}
                alt={c.name}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/30 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 text-white">
                <p className="flex items-center gap-1.5 text-xl font-extrabold">
                  <MapPin className="h-5 w-5 text-brand-400" /> {c.name}
                </p>
                <p className="mt-1 text-sm text-slate-200">{c.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-navy-900 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-400">Simple Journey</p>
            <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">From Search to Keys in 4 Easy Steps</h2>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Search, title: '1. Search & Filter', desc: 'Filter by city, locality, BHK, budget, and property type instantly.' },
              { icon: Building2, title: '2. Inspect Details', desc: 'View photo galleries, amenities, nearby places & interactive maps.' },
              { icon: MessageSquare, title: '3. Submit Enquiry', desc: 'Contact verified property agents directly and track responses.' },
              { icon: CalendarClock, title: '4. Book Site Visit', desc: 'Pick a live conflict-free slot and get instant approval alerts.' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand-500 text-white">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-bold">{title}</h3>
                <p className="mt-2 text-sm text-slate-300">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Post Property CTA */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-brand-200 bg-gradient-to-r from-brand-50 to-white p-8 shadow-sm lg:flex-row lg:items-center">
          <div>
            <h2 className="text-2xl font-extrabold text-navy-900 sm:text-3xl">Are you a Property Owner or Agent?</h2>
            <p className="mt-2 max-w-xl text-sm text-slate-600">
              List apartments, villas, independent houses, or plots with multi-image galleries, interactive map pins, enquiry tracking, and automated site visit scheduling.
            </p>
            <div className="mt-4 flex flex-wrap gap-4 text-xs font-semibold text-navy-800">
              <span className="inline-flex items-center gap-1"><CheckCircle2 className="h-4 w-4 text-emerald-600" /> Verified Leads</span>
              <span className="inline-flex items-center gap-1"><CheckCircle2 className="h-4 w-4 text-emerald-600" /> Conflict-free Visit Slots</span>
              <span className="inline-flex items-center gap-1"><CheckCircle2 className="h-4 w-4 text-emerald-600" /> Real-time Analytics</span>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link to="/register/agent" className="btn-primary px-6 py-3">
              Register as Agent
            </Link>
            <Link to="/register/customer" className="btn-outline px-6 py-3">
              Join as Customer
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

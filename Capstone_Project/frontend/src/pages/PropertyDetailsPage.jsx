import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  BedDouble,
  Bath,
  Maximize2,
  Compass,
  Car,
  Layers,
  Calendar,
  Phone,
  Mail,
  Building2,
  School,
  Hospital,
  Train,
  Heart,
  ChevronLeft,
  ChevronRight,
  Send,
  CalendarClock,
  CheckCircle2,
  Eye,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatPrice, getPrimaryImage } from '../utils/format';
import PropertyMap from '../components/PropertyMap';
import LoadingSpinner from '../components/LoadingSpinner';
import Badge from '../components/Badge';

export default function PropertyDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, updateUserLocal } = useAuth();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  const [enquiry, setEnquiry] = useState({
    customerName: user?.name || '',
    customerEmail: user?.email || '',
    customerPhone: user?.phone || '',
    message: '',
  });
  const [sendingEnq, setSendingEnq] = useState(false);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/properties/${id}`)
      .then((res) => {
        setProperty(res.data.data);
        setEnquiry((prev) => ({
          ...prev,
          customerName: user?.name || prev.customerName,
          customerEmail: user?.email || prev.customerEmail,
          customerPhone: user?.phone || prev.customerPhone,
          message: `Hi, I am interested in "${res.data.data.title}". Please share more details and availability.`,
        }));
      })
      .catch((err) => {
        toast.error(getErrorMessage(err));
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner fullPage label="Loading property details..." />;
  if (!property) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="card p-10">
          <h2 className="text-xl font-bold text-navy-900">Property Not Found</h2>
          <Link to="/properties" className="btn-primary mt-5">
            Browse Properties
          </Link>
        </div>
      </div>
    );
  }

  const images = property.images?.length
    ? property.images
    : [{ url: getPrimaryImage(property), caption: property.title }];
  const currentImg = images[activeIdx] || images[0];
  const savedIds = new Set((user?.savedProperties || []).map((p) => (typeof p === 'object' ? p._id : p)));
  const isSaved = savedIds.has(property._id);

  const handleSave = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to save properties');
      navigate('/login');
      return;
    }
    try {
      const res = await api.post(`/users/saved-properties/${property._id}`);
      updateUserLocal({ ...user, savedProperties: res.data.data.savedProperties });
      toast.success(res.data.message);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleEnquirySubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please login to submit an enquiry');
      navigate('/login', { state: { from: `/properties/${id}` } });
      return;
    }
    setSendingEnq(true);
    try {
      await api.post('/enquiries', {
        propertyId: property._id,
        ...enquiry,
      });
      toast.success('Enquiry submitted! The agent has been notified.');
      setEnquiry((prev) => ({ ...prev, message: '' }));
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSendingEnq(false);
    }
  };

  const lat = property.location?.coordinates?.lat || 16.5062;
  const lng = property.location?.coordinates?.lng || 80.648;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-4 flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <Link to="/" className="hover:text-brand-600">Home</Link>
        <span>/</span>
        <Link to={property.listingType === 'buy' ? '/buy' : '/rent'} className="hover:text-brand-600">
          {property.listingType === 'buy' ? 'Buy' : 'Rent'}
        </Link>
        <span>/</span>
        <Link to={`/properties?city=${encodeURIComponent(property.location?.city || '')}`} className="hover:text-brand-600">
          {property.location?.city}
        </Link>
        <span>/</span>
        <span className="truncate font-semibold text-navy-900">{property.title}</span>
      </nav>

      {/* Title & Price Header */}
      <div className="card mb-6 flex flex-col justify-between gap-4 p-6 lg:flex-row lg:items-center">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span
              className={`rounded-md px-2.5 py-1 text-xs font-bold uppercase text-white ${
                property.listingType === 'buy' ? 'bg-navy-900' : 'bg-brand-500'
              }`}
            >
              For {property.listingType === 'buy' ? 'Sale' : 'Rent'}
            </span>
            <Badge status={property.status} />
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
              <Eye className="h-3.5 w-3.5" /> {property.viewsCount || 1} views
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-navy-900 sm:text-3xl">{property.title}</h1>
          <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-600">
            <MapPin className="h-4 w-4 shrink-0 text-brand-500" />
            {property.location?.address}, {property.location?.locality}, {property.location?.city},{' '}
            {property.location?.state} — {property.location?.pincode}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 lg:flex-col lg:items-end">
          <div className="text-left lg:text-right">
            <p className="text-3xl font-extrabold text-navy-900">
              {formatPrice(property.price, property.listingType)}
            </p>
            {property.maintenanceCharge > 0 && (
              <p className="text-xs text-slate-500">
                + ₹{property.maintenanceCharge.toLocaleString('en-IN')}/mo maintenance
              </p>
            )}
            {property.listingType === 'rent' && property.securityDeposit > 0 && (
              <p className="text-xs text-slate-500">
                Deposit: ₹{property.securityDeposit.toLocaleString('en-IN')}
              </p>
            )}
          </div>
          <div className="flex gap-2">
            <button onClick={handleSave} className="btn-outline">
              <Heart className={`h-4 w-4 ${isSaved ? 'fill-rose-500 text-rose-500' : ''}`} />
              {isSaved ? 'Saved' : 'Save'}
            </button>
            <Link to={`/visits/schedule/${property._id}`} className="btn-primary">
              <CalendarClock className="h-4 w-4" /> Schedule Visit
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column */}
        <div className="space-y-6 lg:col-span-2">
          {/* Gallery */}
          <div className="card overflow-hidden p-3">
            <div className="relative h-[380px] overflow-hidden rounded-xl bg-slate-100 sm:h-[440px]">
              <img
                src={currentImg.url}
                alt={currentImg.caption || property.title}
                onClick={() => setLightbox(true)}
                className="h-full w-full cursor-zoom-in object-cover"
              />
              {images.length > 1 && (
                <>
                  <button
                    onClick={() => setActiveIdx((i) => (i - 1 + images.length) % images.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-navy-900 shadow hover:bg-white"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => setActiveIdx((i) => (i + 1) % images.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-navy-900 shadow hover:bg-white"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
              <span className="absolute bottom-3 right-3 rounded-lg bg-black/60 px-3 py-1 text-xs font-semibold text-white">
                {activeIdx + 1} / {images.length}
              </span>
            </div>

            {images.length > 1 && (
              <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveIdx(i)}
                    className={`h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                      i === activeIdx ? 'border-brand-500 ring-2 ring-brand-200' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img.url} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Key Specs */}
          <div className="card p-6">
            <h2 className="mb-4 text-lg font-bold text-navy-900">Property Specifications</h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                { icon: Building2, label: 'Type', value: property.propertyType },
                { icon: BedDouble, label: 'Configuration', value: property.bhk > 0 ? `${property.bhk} BHK` : 'Plot' },
                { icon: BedDouble, label: 'Bedrooms', value: property.bedrooms || '—' },
                { icon: Bath, label: 'Bathrooms', value: property.bathrooms || '—' },
                { icon: Maximize2, label: 'Built-up Area', value: `${property.areaSqFt?.toLocaleString('en-IN')} sq.ft` },
                { icon: Compass, label: 'Facing', value: property.facing || 'East' },
                { icon: Layers, label: 'Floor', value: property.floor ? `${property.floor} of ${property.totalFloors}` : '—' },
                { icon: Car, label: 'Parking', value: property.parking || '—' },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                  <Icon className="h-4 w-4 text-brand-500" />
                  <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">{label}</p>
                  <p className="text-sm font-bold text-navy-900">{value}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-4 border-t border-slate-100 pt-4 text-sm text-slate-600">
              <span><strong>Furnishing:</strong> {property.furnishing}</span>
              <span><strong>Property Age:</strong> {property.ageOfProperty}</span>
              <span><Calendar className="mr-1 inline h-4 w-4 text-slate-400" /><strong>Status:</strong> {property.status}</span>
            </div>
          </div>

          {/* Description */}
          <div className="card p-6">
            <h2 className="mb-3 text-lg font-bold text-navy-900">About This Property</h2>
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">{property.description}</p>
          </div>

          {/* Amenities */}
          {property.amenities?.length > 0 && (
            <div className="card p-6">
              <h2 className="mb-4 text-lg font-bold text-navy-900">Amenities & Features</h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {property.amenities.map((a) => (
                  <div key={a} className="flex items-center gap-2 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-sm font-medium text-navy-900">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" /> {a}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Location Map & Nearby Places */}
          <div className="card p-6">
            <h2 className="mb-2 text-lg font-bold text-navy-900">Location & Neighborhood</h2>
            <p className="mb-4 text-sm text-slate-600">
              {property.location?.address}, {property.location?.locality}, {property.location?.city},{' '}
              {property.location?.state} — PIN: <strong>{property.location?.pincode}</strong>
            </p>
            <PropertyMap
              lat={lat}
              lng={lng}
              title={property.title}
              address={`${property.location?.locality}, ${property.location?.city}`}
              height="340px"
            />

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              {[
                { key: 'schools', label: 'Nearby Schools', icon: School, color: 'text-sky-600' },
                { key: 'hospitals', label: 'Nearby Hospitals', icon: Hospital, color: 'text-rose-600' },
                { key: 'transport', label: 'Transportation', icon: Train, color: 'text-emerald-600' },
              ].map(({ key, label, icon: Icon, color }) => (
                <div key={key} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <h3 className="mb-2.5 flex items-center gap-2 text-sm font-bold text-navy-900">
                    <Icon className={`h-4 w-4 ${color}`} /> {label}
                  </h3>
                  {(property.nearbyPlaces?.[key] || []).length === 0 ? (
                    <p className="text-xs text-slate-400">Not specified</p>
                  ) : (
                    <ul className="space-y-1.5 text-xs text-slate-600">
                      {property.nearbyPlaces[key].map((item, idx) => (
                        <li key={idx} className="flex items-center justify-between gap-2">
                          <span className="font-medium text-slate-800">{item.name}</span>
                          <span className="shrink-0 rounded bg-white px-1.5 py-0.5 font-semibold text-navy-700 shadow-sm">
                            {item.distance}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Sidebar: Agent & Enquiry */}
        <aside className="space-y-6">
          {/* Agent Contact Card */}
          <div className="card overflow-hidden">
            <div className="bg-navy-900 px-5 py-4 text-white">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-300">Listed By</p>
              <h3 className="mt-0.5 text-lg font-bold">{property.agentSnapshot?.name || 'Verified Agent'}</h3>
              {property.agentSnapshot?.agencyName && (
                <p className="text-xs text-slate-300">{property.agentSnapshot.agencyName}</p>
              )}
            </div>
            <div className="space-y-3 p-5 text-sm">
              {property.agentSnapshot?.phone && (
                <a
                  href={`tel:${property.agentSnapshot.phone}`}
                  className="flex items-center gap-2.5 rounded-lg border border-slate-200 px-3.5 py-2.5 font-medium text-navy-900 hover:bg-slate-50"
                >
                  <Phone className="h-4 w-4 text-brand-500" /> {property.agentSnapshot.phone}
                </a>
              )}
              {property.agentSnapshot?.email && (
                <a
                  href={`mailto:${property.agentSnapshot.email}`}
                  className="flex items-center gap-2.5 rounded-lg border border-slate-200 px-3.5 py-2.5 font-medium text-navy-900 hover:bg-slate-50"
                >
                  <Mail className="h-4 w-4 text-brand-500" /> {property.agentSnapshot.email}
                </a>
              )}
              <Link to={`/visits/schedule/${property._id}`} className="btn-navy w-full py-2.5">
                <CalendarClock className="h-4 w-4" /> Book a Site Visit
              </Link>
            </div>
          </div>

          {/* Enquiry Form */}
          <div className="card sticky top-20 p-5">
            <h3 className="mb-1 text-lg font-bold text-navy-900">Submit an Enquiry</h3>
            <p className="mb-4 text-xs text-slate-500">
              Send a direct message to the agent. Instant email & in-app notification is delivered.
            </p>
            <form onSubmit={handleEnquirySubmit} className="space-y-3.5">
              <div>
                <label className="label-text">Your Name *</label>
                <input
                  type="text"
                  required
                  className="input-field"
                  value={enquiry.customerName}
                  onChange={(e) => setEnquiry({ ...enquiry, customerName: e.target.value })}
                />
              </div>
              <div>
                <label className="label-text">Email *</label>
                <input
                  type="email"
                  required
                  className="input-field"
                  value={enquiry.customerEmail}
                  onChange={(e) => setEnquiry({ ...enquiry, customerEmail: e.target.value })}
                />
              </div>
              <div>
                <label className="label-text">Phone Number *</label>
                <input
                  type="tel"
                  required
                  className="input-field"
                  placeholder="+91 98765 43210"
                  value={enquiry.customerPhone}
                  onChange={(e) => setEnquiry({ ...enquiry, customerPhone: e.target.value })}
                />
              </div>
              <div>
                <label className="label-text">Message *</label>
                <textarea
                  rows={3}
                  required
                  className="input-field"
                  value={enquiry.message}
                  onChange={(e) => setEnquiry({ ...enquiry, message: e.target.value })}
                />
              </div>
              <button type="submit" disabled={sendingEnq} className="btn-primary w-full py-2.5">
                <Send className="h-4 w-4" /> {sendingEnq ? 'Sending...' : 'Send Enquiry'}
              </button>
            </form>
          </div>
        </aside>
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={() => setLightbox(false)}
        >
          <button
            className="absolute right-5 top-5 rounded-full bg-white/15 p-2 text-white hover:bg-white/30"
            onClick={() => setLightbox(false)}
          >
            <X className="h-6 w-6" />
          </button>
          <img
            src={currentImg.url}
            alt={currentImg.caption}
            className="max-h-[88vh] max-w-[92vw] rounded-lg object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}

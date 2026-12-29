import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { CalendarClock, MapPin, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';
import { formatPrice, getPrimaryImage } from '../utils/format';
import LoadingSpinner from '../components/LoadingSpinner';

export default function SiteVisitSchedulingPage() {
  const { propertyId } = useParams();
  const navigate = useNavigate();
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [visitDate, setVisitDate] = useState(tomorrow);
  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedTime, setSelectedTime] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get(`/properties/${propertyId}?trackView=false`)
      .then((res) => setProperty(res.data.data))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [propertyId]);

  useEffect(() => {
    if (!visitDate || !propertyId) return;
    setLoadingSlots(true);
    setSelectedTime('');
    api
      .get('/visits/available-slots', { params: { propertyId, date: visitDate } })
      .then((res) => setSlots(res.data.data.slots || []))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoadingSlots(false));
  }, [propertyId, visitDate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedTime) {
      toast.error('Please select an available time slot');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/visits', {
        propertyId,
        visitDate,
        visitTime: selectedTime,
        notes,
      });
      toast.success('Site visit requested! Agent has been notified.');
      navigate('/visits');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner fullPage label="Loading property schedule..." />;
  if (!property) return <div className="p-12 text-center">Property not found.</div>;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <Link to={`/properties/${property._id}`} className="mb-4 inline-block text-sm font-semibold text-navy-700 hover:text-brand-600">
        ← Back to Property Details
      </Link>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* Property Summary */}
        <div className="card overflow-hidden">
          <img src={getPrimaryImage(property)} alt={property.title} className="h-44 w-full object-cover" />
          <div className="p-4">
            <p className="text-xl font-extrabold text-navy-900">{formatPrice(property.price, property.listingType)}</p>
            <h2 className="mt-1 font-bold text-navy-900">{property.title}</h2>
            <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
              <MapPin className="h-3.5 w-3.5 text-brand-500" /> {property.location?.locality}, {property.location?.city}
            </p>
            <div className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-600">
              <p><strong>Agent:</strong> {property.agentSnapshot?.name}</p>
              <p><strong>Phone:</strong> {property.agentSnapshot?.phone || '—'}</p>
            </div>
          </div>
        </div>

        {/* Scheduling Form */}
        <form onSubmit={handleSubmit} className="card space-y-5 p-6 md:col-span-2">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-extrabold text-navy-900">
              <CalendarClock className="h-6 w-6 text-brand-500" /> Schedule a Site Visit
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Choose your preferred date and an open time slot. Already booked slots are automatically disabled to prevent conflicts.
            </p>
          </div>

          <div>
            <label className="label-text">Select Visit Date *</label>
            <input
              type="date"
              required
              min={new Date().toISOString().split('T')[0]}
              className="input-field max-w-xs"
              value={visitDate}
              onChange={(e) => setVisitDate(e.target.value)}
            />
          </div>

          <div>
            <label className="label-text flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-brand-500" /> Available Time Slots for {visitDate} *
            </label>
            {loadingSlots ? (
              <p className="py-4 text-sm text-slate-500">Checking real-time slot availability...</p>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {slots.map((slot) => {
                  const active = selectedTime === slot.time;
                  return (
                    <button
                      type="button"
                      key={slot.time}
                      disabled={!slot.available}
                      onClick={() => setSelectedTime(slot.time)}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-3 text-sm font-bold transition ${
                        !slot.available
                          ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 line-through'
                          : active
                          ? 'border-brand-500 bg-brand-500 text-white shadow'
                          : 'border-slate-200 bg-white text-navy-900 hover:border-brand-500 hover:bg-brand-50'
                      }`}
                    >
                      {slot.available ? (
                        active && <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        <AlertCircle className="h-3.5 w-3.5" />
                      )}
                      {slot.time}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div>
            <label className="label-text">Notes for Agent (Optional)</label>
            <textarea
              rows={3}
              className="input-field"
              placeholder="e.g., Visiting with family, would like to inspect parking and amenities..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <button type="submit" disabled={submitting || !selectedTime} className="btn-primary w-full py-3">
            {submitting ? 'Submitting Request...' : 'Confirm Site Visit Request'}
          </button>
        </form>
      </div>
    </div>
  );
}

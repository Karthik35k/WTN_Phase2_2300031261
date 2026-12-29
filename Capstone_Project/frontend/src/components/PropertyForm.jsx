import { useState } from 'react';
import { UploadCloud, Trash2, Star, Plus, X, MapPin } from 'lucide-react';
import { AMENITIES_OPTIONS } from '../utils/format';
import PropertyMap from './PropertyMap';

const emptyState = {
  title: '',
  description: '',
  listingType: 'buy',
  propertyType: 'Apartment',
  status: 'Available',
  price: '',
  securityDeposit: '',
  maintenanceCharge: '',
  bhk: 2,
  bedrooms: 2,
  bathrooms: 2,
  areaSqFt: '',
  furnishing: 'Semi-Furnished',
  floor: '',
  totalFloors: 5,
  facing: 'East',
  ageOfProperty: '0-1 years',
  parking: '1 Covered Car',
  amenities: ['Lift', 'Power Backup', '24x7 Security'],
  address: '',
  locality: '',
  city: 'Vijayawada',
  state: 'Andhra Pradesh',
  pincode: '',
  lat: 16.5062,
  lng: 80.648,
  schools: [{ name: '', distance: '' }],
  hospitals: [{ name: '', distance: '' }],
  transport: [{ name: '', distance: '' }],
};

export default function PropertyForm({
  initialData,
  onSubmit,
  submitting = false,
  mode = 'create',
  onDeleteExistingImage,
  onSetPrimaryImage,
}) {
  const [form, setForm] = useState(() => {
    if (!initialData) return emptyState;
    return {
      ...emptyState,
      title: initialData.title || '',
      description: initialData.description || '',
      listingType: initialData.listingType || 'buy',
      propertyType: initialData.propertyType || 'Apartment',
      status: initialData.status || 'Available',
      price: initialData.price ?? '',
      securityDeposit: initialData.securityDeposit ?? '',
      maintenanceCharge: initialData.maintenanceCharge ?? '',
      bhk: initialData.bhk ?? 2,
      bedrooms: initialData.bedrooms ?? 2,
      bathrooms: initialData.bathrooms ?? 2,
      areaSqFt: initialData.areaSqFt ?? '',
      furnishing: initialData.furnishing || 'Semi-Furnished',
      floor: initialData.floor || '',
      totalFloors: initialData.totalFloors ?? 5,
      facing: initialData.facing || 'East',
      ageOfProperty: initialData.ageOfProperty || '0-1 years',
      parking: initialData.parking || '1 Covered Car',
      amenities: initialData.amenities || [],
      address: initialData.location?.address || '',
      locality: initialData.location?.locality || '',
      city: initialData.location?.city || '',
      state: initialData.location?.state || 'Andhra Pradesh',
      pincode: initialData.location?.pincode || '',
      lat: initialData.location?.coordinates?.lat ?? 16.5062,
      lng: initialData.location?.coordinates?.lng ?? 80.648,
      schools: initialData.nearbyPlaces?.schools?.length ? initialData.nearbyPlaces.schools : [{ name: '', distance: '' }],
      hospitals: initialData.nearbyPlaces?.hospitals?.length ? initialData.nearbyPlaces.hospitals : [{ name: '', distance: '' }],
      transport: initialData.nearbyPlaces?.transport?.length ? initialData.nearbyPlaces.transport : [{ name: '', distance: '' }],
    };
  });

  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [extraUrls, setExtraUrls] = useState([]);

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const toggleAmenity = (amenity) => {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    setSelectedFiles((prev) => [...prev, ...files]);
    setPreviews((prev) => [...prev, ...files.map((f) => ({ name: f.name, url: URL.createObjectURL(f) }))]);
  };

  const removeNewFile = (index) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const addExtraUrl = () => {
    if (!imageUrlInput.trim()) return;
    setExtraUrls((prev) => [...prev, imageUrlInput.trim()]);
    setImageUrlInput('');
  };

  const updatePlace = (group, idx, key, val) => {
    setForm((prev) => ({
      ...prev,
      [group]: prev[group].map((item, i) => (i === idx ? { ...item, [key]: val } : item)),
    }));
  };

  const addPlace = (group) => {
    setForm((prev) => ({ ...prev, [group]: [...prev[group], { name: '', distance: '' }] }));
  };

  const removePlace = (group, idx) => {
    setForm((prev) => ({
      ...prev,
      [group]: prev[group].length > 1 ? prev[group].filter((_, i) => i !== idx) : [{ name: '', distance: '' }],
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('title', form.title);
    fd.append('description', form.description);
    fd.append('listingType', form.listingType);
    fd.append('propertyType', form.propertyType);
    fd.append('status', form.status);
    fd.append('price', form.price);
    fd.append('securityDeposit', form.securityDeposit || 0);
    fd.append('maintenanceCharge', form.maintenanceCharge || 0);
    fd.append('bhk', form.bhk);
    fd.append('bedrooms', form.bedrooms);
    fd.append('bathrooms', form.bathrooms);
    fd.append('areaSqFt', form.areaSqFt);
    fd.append('furnishing', form.furnishing);
    fd.append('floor', form.floor);
    fd.append('totalFloors', form.totalFloors);
    fd.append('facing', form.facing);
    fd.append('ageOfProperty', form.ageOfProperty);
    fd.append('parking', form.parking);
    fd.append('amenities', JSON.stringify(form.amenities));
    fd.append(
      'location',
      JSON.stringify({
        address: form.address,
        locality: form.locality,
        city: form.city,
        state: form.state,
        pincode: form.pincode,
        coordinates: { lat: Number(form.lat), lng: Number(form.lng) },
      })
    );
    fd.append(
      'nearbyPlaces',
      JSON.stringify({
        schools: form.schools.filter((p) => p.name.trim()),
        hospitals: form.hospitals.filter((p) => p.name.trim()),
        transport: form.transport.filter((p) => p.name.trim()),
      })
    );
    if (extraUrls.length > 0) {
      fd.append('imageUrls', JSON.stringify(extraUrls));
    }
    selectedFiles.forEach((file) => fd.append('images', file));
    onSubmit(fd);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Details */}
      <div className="card p-6">
        <h3 className="mb-4 text-lg font-bold text-navy-900">1. Basic Information</h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="label-text">Property Name / Title *</label>
            <input
              type="text"
              required
              className="input-field"
              placeholder="e.g., Skyline Crest 2BHK Apartment in Benz Circle"
              value={form.title}
              onChange={(e) => update('title', e.target.value)}
            />
          </div>
          <div>
            <label className="label-text">Listing Category *</label>
            <select className="input-field" value={form.listingType} onChange={(e) => update('listingType', e.target.value)}>
              <option value="buy">Buy (For Sale)</option>
              <option value="rent">Rent (Monthly Rental)</option>
            </select>
          </div>
          <div>
            <label className="label-text">Property Type *</label>
            <select className="input-field" value={form.propertyType} onChange={(e) => update('propertyType', e.target.value)}>
              <option value="Apartment">Apartment</option>
              <option value="Villa">Villa</option>
              <option value="Independent House">Independent House</option>
              <option value="Plot">Plot</option>
            </select>
          </div>
          <div>
            <label className="label-text">Availability Status *</label>
            <select className="input-field" value={form.status} onChange={(e) => update('status', e.target.value)}>
              <option value="Available">Available</option>
              <option value="Sold">Sold</option>
              <option value="Rented">Rented</option>
            </select>
          </div>
          <div>
            <label className="label-text">Furnishing</label>
            <select className="input-field" value={form.furnishing} onChange={(e) => update('furnishing', e.target.value)}>
              <option value="Furnished">Furnished</option>
              <option value="Semi-Furnished">Semi-Furnished</option>
              <option value="Unfurnished">Unfurnished</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="label-text">Description *</label>
            <textarea
              required
              rows={4}
              className="input-field"
              placeholder="Describe the property highlights, layout, surroundings, and features..."
              value={form.description}
              onChange={(e) => update('description', e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Pricing & Specs */}
      <div className="card p-6">
        <h3 className="mb-4 text-lg font-bold text-navy-900">2. Pricing & Specifications</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="label-text">
              {form.listingType === 'buy' ? 'Sale Price (₹) *' : 'Monthly Rent (₹) *'}
            </label>
            <input
              type="number"
              required
              min="1"
              className="input-field"
              value={form.price}
              onChange={(e) => update('price', e.target.value)}
            />
          </div>
          {form.listingType === 'rent' && (
            <div>
              <label className="label-text">Security Deposit (₹)</label>
              <input
                type="number"
                min="0"
                className="input-field"
                value={form.securityDeposit}
                onChange={(e) => update('securityDeposit', e.target.value)}
              />
            </div>
          )}
          <div>
            <label className="label-text">Maintenance / mo (₹)</label>
            <input
              type="number"
              min="0"
              className="input-field"
              value={form.maintenanceCharge}
              onChange={(e) => update('maintenanceCharge', e.target.value)}
            />
          </div>
          <div>
            <label className="label-text">Area (Sq. Ft.) *</label>
            <input
              type="number"
              required
              min="1"
              className="input-field"
              value={form.areaSqFt}
              onChange={(e) => update('areaSqFt', e.target.value)}
            />
          </div>
          <div>
            <label className="label-text">BHK</label>
            <input type="number" min="0" className="input-field" value={form.bhk} onChange={(e) => update('bhk', e.target.value)} />
          </div>
          <div>
            <label className="label-text">Bedrooms</label>
            <input type="number" min="0" className="input-field" value={form.bedrooms} onChange={(e) => update('bedrooms', e.target.value)} />
          </div>
          <div>
            <label className="label-text">Bathrooms</label>
            <input type="number" min="0" className="input-field" value={form.bathrooms} onChange={(e) => update('bathrooms', e.target.value)} />
          </div>
          <div>
            <label className="label-text">Facing</label>
            <select className="input-field" value={form.facing} onChange={(e) => update('facing', e.target.value)}>
              {['East', 'West', 'North', 'South', 'North-East', 'North-West'].map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text">Floor</label>
            <input type="text" className="input-field" placeholder="e.g. 5th" value={form.floor} onChange={(e) => update('floor', e.target.value)} />
          </div>
          <div>
            <label className="label-text">Total Floors</label>
            <input type="number" min="1" className="input-field" value={form.totalFloors} onChange={(e) => update('totalFloors', e.target.value)} />
          </div>
          <div>
            <label className="label-text">Parking</label>
            <input type="text" className="input-field" value={form.parking} onChange={(e) => update('parking', e.target.value)} />
          </div>
          <div>
            <label className="label-text">Property Age</label>
            <input type="text" className="input-field" value={form.ageOfProperty} onChange={(e) => update('ageOfProperty', e.target.value)} />
          </div>
        </div>
      </div>

      {/* Location & Map */}
      <div className="card p-6">
        <h3 className="mb-4 text-lg font-bold text-navy-900">3. Location & Map Pin</h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="label-text">Complete Address *</label>
            <input
              type="text"
              required
              className="input-field"
              placeholder="House/Flat No., Street, Landmark"
              value={form.address}
              onChange={(e) => update('address', e.target.value)}
            />
          </div>
          <div>
            <label className="label-text">Locality *</label>
            <input type="text" required className="input-field" placeholder="e.g. Benz Circle" value={form.locality} onChange={(e) => update('locality', e.target.value)} />
          </div>
          <div>
            <label className="label-text">City *</label>
            <input type="text" required className="input-field" placeholder="e.g. Vijayawada" value={form.city} onChange={(e) => update('city', e.target.value)} />
          </div>
          <div>
            <label className="label-text">State</label>
            <input type="text" className="input-field" value={form.state} onChange={(e) => update('state', e.target.value)} />
          </div>
          <div>
            <label className="label-text">PIN Code *</label>
            <input type="text" required className="input-field" placeholder="520010" value={form.pincode} onChange={(e) => update('pincode', e.target.value)} />
          </div>
          <div>
            <label className="label-text">Latitude</label>
            <input type="number" step="any" className="input-field" value={form.lat} onChange={(e) => update('lat', e.target.value)} />
          </div>
          <div>
            <label className="label-text">Longitude</label>
            <input type="number" step="any" className="input-field" value={form.lng} onChange={(e) => update('lng', e.target.value)} />
          </div>
          <div className="md:col-span-2">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <MapPin className="h-3.5 w-3.5 text-brand-500" /> Click anywhere on the map to set the exact property coordinates.
            </p>
            <PropertyMap
              lat={form.lat}
              lng={form.lng}
              title={form.title || 'Selected Location'}
              address={`${form.locality} ${form.city}`}
              height="280px"
              selectable
              onPick={({ lat, lng }) => setForm((p) => ({ ...p, lat, lng }))}
            />
          </div>
        </div>
      </div>

      {/* Amenities */}
      <div className="card p-6">
        <h3 className="mb-4 text-lg font-bold text-navy-900">4. Amenities</h3>
        <div className="flex flex-wrap gap-2">
          {AMENITIES_OPTIONS.map((amenity) => {
            const active = form.amenities.includes(amenity);
            return (
              <button
                type="button"
                key={amenity}
                onClick={() => toggleAmenity(amenity)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'border-brand-500 bg-brand-50 text-brand-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-navy-400'
                }`}
              >
                {active ? '✓ ' : '+ '}
                {amenity}
              </button>
            );
          })}
        </div>
      </div>

      {/* Nearby Places */}
      <div className="card p-6">
        <h3 className="mb-4 text-lg font-bold text-navy-900">5. Nearby Schools, Hospitals & Transport</h3>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {[
            { key: 'schools', label: 'Schools' },
            { key: 'hospitals', label: 'Hospitals' },
            { key: 'transport', label: 'Transportation' },
          ].map(({ key, label }) => (
            <div key={key} className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="label-text mb-0">{label}</span>
                <button
                  type="button"
                  onClick={() => addPlace(key)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </div>
              {form[key].map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Name"
                    className="input-field py-2 text-xs"
                    value={item.name}
                    onChange={(e) => updatePlace(key, idx, 'name', e.target.value)}
                  />
                  <input
                    type="text"
                    placeholder="1.2 km"
                    className="input-field w-24 py-2 text-xs"
                    value={item.distance}
                    onChange={(e) => updatePlace(key, idx, 'distance', e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => removePlace(key, idx)}
                    className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-500"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Images */}
      <div className="card p-6">
        <h3 className="mb-4 text-lg font-bold text-navy-900">6. Property Images</h3>

        {mode === 'edit' && initialData?.images?.length > 0 && (
          <div className="mb-5">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Current Images</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {initialData.images.map((img) => (
                <div key={img._id} className="group relative overflow-hidden rounded-lg border border-slate-200">
                  <img src={img.url} alt={img.caption} className="h-28 w-full object-cover" />
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-black/60 p-1.5">
                    {onSetPrimaryImage && (
                      <button
                        type="button"
                        onClick={() => onSetPrimaryImage(img._id)}
                        className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold ${
                          img.isPrimary ? 'bg-brand-500 text-white' : 'bg-white/20 text-white hover:bg-white/40'
                        }`}
                      >
                        <Star className="h-3 w-3" /> {img.isPrimary ? 'Primary' : 'Set Primary'}
                      </button>
                    )}
                    {onDeleteExistingImage && (
                      <button
                        type="button"
                        onClick={() => onDeleteExistingImage(img._id)}
                        className="rounded bg-rose-500 p-1 text-white hover:bg-rose-600"
                        title="Remove image"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center transition hover:border-brand-500 hover:bg-brand-50/30">
          <UploadCloud className="h-10 w-10 text-brand-500" />
          <p className="mt-2 text-sm font-semibold text-navy-900">Click to upload multiple property images</p>
          <p className="text-xs text-slate-500">PNG, JPG, or WebP up to 8 MB each (max 10 images). Stored via Cloudinary.</p>
          <input type="file" multiple accept="image/*" className="hidden" onChange={handleFileChange} />
        </label>

        {previews.length > 0 && (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {previews.map((p, idx) => (
              <div key={idx} className="relative overflow-hidden rounded-lg border border-slate-200">
                <img src={p.url} alt={p.name} className="h-28 w-full object-cover" />
                <button
                  type="button"
                  onClick={() => removeNewFile(idx)}
                  className="absolute right-1.5 top-1.5 rounded-full bg-rose-500 p-1 text-white shadow"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {mode === 'create' && (
          <div className="mt-5">
            <label className="label-text">Or add image URL (optional)</label>
            <div className="flex gap-2">
              <input
                type="url"
                className="input-field"
                placeholder="https://images.unsplash.com/..."
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
              />
              <button type="button" onClick={addExtraUrl} className="btn-outline shrink-0">
                Add URL
              </button>
            </div>
            {extraUrls.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {extraUrls.map((u, i) => (
                  <span key={i} className="inline-flex items-center gap-1 rounded-full bg-navy-50 px-3 py-1 text-xs text-navy-800">
                    {u.slice(0, 35)}...
                    <button type="button" onClick={() => setExtraUrls((prev) => prev.filter((_, idx) => idx !== i))}>
                      <X className="h-3 w-3 text-rose-500" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center justify-end gap-3">
        <button type="submit" disabled={submitting} className="btn-primary px-8 py-3 text-base">
          {submitting ? 'Saving...' : mode === 'create' ? 'Publish Property Listing' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}

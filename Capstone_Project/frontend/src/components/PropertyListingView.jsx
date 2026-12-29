import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import PropertyCard from './PropertyCard';
import LoadingSpinner from './LoadingSpinner';

export default function PropertyListingView({ lockedListingType = null, heading, subtitle }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated, user, updateUserLocal } = useAuth();
  const [properties, setProperties] = useState([]);
  const [facets, setFacets] = useState({ cities: [], localities: {} });
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(true);

  const [filters, setFilters] = useState({
    q: searchParams.get('q') || '',
    city: searchParams.get('city') || '',
    locality: searchParams.get('locality') || '',
    listingType: lockedListingType || searchParams.get('listingType') || '',
    propertyType: searchParams.get('propertyType') || '',
    bhk: searchParams.get('bhk') || '',
    bedrooms: searchParams.get('bedrooms') || '',
    bathrooms: searchParams.get('bathrooms') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    sort: searchParams.get('sort') || 'latest',
    page: Number(searchParams.get('page')) || 1,
  });

  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      listingType: lockedListingType || searchParams.get('listingType') || '',
      city: searchParams.get('city') || prev.city,
      bhk: searchParams.get('bhk') || prev.bhk,
      q: searchParams.get('q') || '',
      propertyType: searchParams.get('propertyType') || prev.propertyType,
    }));
  }, [lockedListingType]);

  useEffect(() => {
    api.get('/search/facets').then((res) => setFacets(res.data.data || { cities: [], localities: {} })).catch(() => {});
  }, []);

  const fetchResults = useCallback(async (activeFilters) => {
    setLoading(true);
    try {
      const params = {};
      Object.entries(activeFilters).forEach(([k, v]) => {
        if (v !== '' && v !== null && v !== undefined) params[k] = v;
      });
      if (lockedListingType) params.listingType = lockedListingType;
      params.limit = 9;
      const res = await api.get('/search', { params });
      setProperties(res.data.data || []);
      setPagination(res.data.pagination || { page: 1, pages: 1, total: 0 });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [lockedListingType]);

  useEffect(() => {
    fetchResults(filters);
    const cleanParams = {};
    Object.entries(filters).forEach(([k, v]) => {
      if (v && !(lockedListingType && k === 'listingType')) cleanParams[k] = String(v);
    });
    setSearchParams(cleanParams, { replace: true });
  }, [filters, fetchResults]);

  const setField = (k, v) => setFilters((prev) => ({ ...prev, [k]: v, page: 1 }));

  const resetFilters = () =>
    setFilters({
      q: '',
      city: '',
      locality: '',
      listingType: lockedListingType || '',
      propertyType: '',
      bhk: '',
      bedrooms: '',
      bathrooms: '',
      minPrice: '',
      maxPrice: '',
      sort: 'latest',
      page: 1,
    });

  const handleToggleSave = async (propertyId) => {
    if (!isAuthenticated) {
      toast.error('Please login to save properties');
      return;
    }
    try {
      const res = await api.post(`/users/saved-properties/${propertyId}`);
      updateUserLocal({ ...user, savedProperties: res.data.data.savedProperties });
      toast.success(res.data.message);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const savedIds = new Set((user?.savedProperties || []).map((p) => (typeof p === 'object' ? p._id : p)));
  const cityLocalities = filters.city ? facets.localities?.[filters.city] || [] : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="mb-6 flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-r from-navy-900 to-navy-700 p-6 text-white shadow-md sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">{heading}</h1>
          <p className="mt-1 text-sm text-slate-200">{subtitle}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-lg bg-white/15 px-3.5 py-2 text-sm font-semibold backdrop-blur-sm">
            {pagination.total} Properties Found
          </span>
          <button
            onClick={() => setShowFilters((s) => !s)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-500 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-brand-600 lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" /> Filters
          </button>
        </div>
      </div>

      {/* Top Search Bar */}
      <div className="card mb-6 flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            className="input-field pl-10"
            placeholder="Search by project name, locality, city, or PIN code..."
            value={filters.q}
            onChange={(e) => setField('q', e.target.value)}
          />
        </div>
        <select
          className="input-field sm:w-48"
          value={filters.sort}
          onChange={(e) => setField('sort', e.target.value)}
        >
          <option value="latest">Sort: Latest Listings</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="area_desc">Largest Area</option>
          <option value="popular">Most Popular</option>
        </select>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        {/* Filter Sidebar */}
        <aside className={`${showFilters ? 'block' : 'hidden'} lg:block`}>
          <div className="card sticky top-20 space-y-4 p-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-navy-900">
                <SlidersHorizontal className="h-4 w-4 text-brand-500" /> Filter Properties
              </h2>
              <button
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
              >
                <RotateCcw className="h-3 w-3" /> Reset
              </button>
            </div>

            {!lockedListingType && (
              <div>
                <label className="label-text">Category</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { label: 'All', value: '' },
                    { label: 'Buy', value: 'buy' },
                    { label: 'Rent', value: 'rent' },
                  ].map((opt) => (
                    <button
                      key={opt.label}
                      onClick={() => setField('listingType', opt.value)}
                      className={`rounded-lg border py-1.5 text-xs font-bold transition ${
                        filters.listingType === opt.value
                          ? 'border-navy-900 bg-navy-900 text-white'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="label-text">City</label>
              <select className="input-field" value={filters.city} onChange={(e) => { setField('city', e.target.value); setField('locality', ''); }}>
                <option value="">All Cities</option>
                {facets.cities.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name} ({c.count})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label-text">Locality</label>
              {cityLocalities.length > 0 ? (
                <select className="input-field" value={filters.locality} onChange={(e) => setField('locality', e.target.value)}>
                  <option value="">All Localities</option>
                  {cityLocalities.map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. Benz Circle"
                  value={filters.locality}
                  onChange={(e) => setField('locality', e.target.value)}
                />
              )}
            </div>

            <div>
              <label className="label-text">Property Type</label>
              <select className="input-field" value={filters.propertyType} onChange={(e) => setField('propertyType', e.target.value)}>
                <option value="">All Types</option>
                <option value="Apartment">Apartment</option>
                <option value="Villa">Villa</option>
                <option value="Independent House">Independent House</option>
                <option value="Plot">Plot</option>
              </select>
            </div>

            <div>
              <label className="label-text">BHK Configuration</label>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: 'Any', val: '' },
                  { label: '1', val: '1' },
                  { label: '2', val: '2' },
                  { label: '3', val: '3' },
                  { label: '4+', val: '4' },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    onClick={() => setField('bhk', opt.val)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                      filters.bhk === opt.val
                        ? 'border-brand-500 bg-brand-500 text-white'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-brand-400'
                    }`}
                  >
                    {opt.label === 'Any' ? 'Any' : `${opt.label} BHK`}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="label-text">Budget Range (₹)</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="Min ₹"
                  className="input-field text-xs"
                  value={filters.minPrice}
                  onChange={(e) => setField('minPrice', e.target.value)}
                />
                <input
                  type="number"
                  placeholder="Max ₹"
                  className="input-field text-xs"
                  value={filters.maxPrice}
                  onChange={(e) => setField('maxPrice', e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="label-text">Min Beds</label>
                <select className="input-field text-xs" value={filters.bedrooms} onChange={(e) => setField('bedrooms', e.target.value)}>
                  <option value="">Any</option>
                  <option value="1">1+</option>
                  <option value="2">2+</option>
                  <option value="3">3+</option>
                  <option value="4">4+</option>
                </select>
              </div>
              <div>
                <label className="label-text">Min Baths</label>
                <select className="input-field text-xs" value={filters.bathrooms} onChange={(e) => setField('bathrooms', e.target.value)}>
                  <option value="">Any</option>
                  <option value="1">1+</option>
                  <option value="2">2+</option>
                  <option value="3">3+</option>
                  <option value="4">4+</option>
                </select>
              </div>
            </div>
          </div>
        </aside>

        {/* Results Grid */}
        <section className="lg:col-span-3">
          {loading ? (
            <LoadingSpinner label="Searching matching properties..." />
          ) : properties.length === 0 ? (
            <div className="card p-12 text-center">
              <Search className="mx-auto h-12 w-12 text-slate-300" />
              <h3 className="mt-4 text-lg font-bold text-navy-900">No matching properties found</h3>
              <p className="mt-1 text-sm text-slate-500">
                Try clearing some filters or searching a different locality or budget range.
              </p>
              <button onClick={resetFilters} className="btn-primary mt-5">
                Clear All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {properties.map((p) => (
                  <PropertyCard
                    key={p._id}
                    property={p}
                    saved={savedIds.has(p._id)}
                    onToggleSave={handleToggleSave}
                  />
                ))}
              </div>

              {/* Pagination */}
              {pagination.pages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-2">
                  <button
                    disabled={pagination.page <= 1}
                    onClick={() => setFilters((p) => ({ ...p, page: p.page - 1 }))}
                    className="btn-outline px-3 py-2"
                  >
                    <ChevronLeft className="h-4 w-4" /> Prev
                  </button>
                  {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((pg) => (
                    <button
                      key={pg}
                      onClick={() => setFilters((p) => ({ ...p, page: pg }))}
                      className={`h-9 w-9 rounded-lg text-sm font-bold transition ${
                        pg === pagination.page
                          ? 'bg-navy-900 text-white'
                          : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {pg}
                    </button>
                  ))}
                  <button
                    disabled={pagination.page >= pagination.pages}
                    onClick={() => setFilters((p) => ({ ...p, page: p.page + 1 }))}
                    className="btn-outline px-3 py-2"
                  >
                    Next <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}

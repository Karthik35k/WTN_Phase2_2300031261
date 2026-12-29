import { Link } from 'react-router-dom';
import { MapPin, BedDouble, Bath, Maximize2, Heart, Building } from 'lucide-react';
import { formatPrice, getPrimaryImage } from '../utils/format';
import Badge from './Badge';

export default function PropertyCard({ property, saved = false, onToggleSave }) {
  const imageUrl = getPrimaryImage(property);

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-card transition duration-300 hover:-translate-y-0.5 hover:shadow-hover">
      <div className="relative h-52 w-full overflow-hidden bg-slate-100">
        <Link to={`/properties/${property._id}`}>
          <img
            src={imageUrl}
            alt={property.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            loading="lazy"
          />
        </Link>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-navy-950/80 to-transparent" />

        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          <span
            className={`rounded-md px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white shadow ${
              property.listingType === 'buy' ? 'bg-navy-900' : 'bg-brand-500'
            }`}
          >
            For {property.listingType === 'buy' ? 'Sale' : 'Rent'}
          </span>
          <Badge status={property.status} />
        </div>

        {onToggleSave && (
          <button
            onClick={(e) => {
              e.preventDefault();
              onToggleSave(property._id);
            }}
            className="absolute right-3 top-3 rounded-full bg-white/90 p-2 text-slate-600 shadow transition hover:bg-white hover:text-rose-500"
            aria-label="Save property"
          >
            <Heart className={`h-4 w-4 ${saved ? 'fill-rose-500 text-rose-500' : ''}`} />
          </button>
        )}

        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-white">
          <p className="text-xl font-extrabold drop-shadow">
            {formatPrice(property.price, property.listingType)}
          </p>
          <span className="rounded bg-black/45 px-2 py-0.5 text-[11px] font-medium backdrop-blur-sm">
            {property.images?.length || 1} Photos
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-brand-600">
          <Building className="h-3.5 w-3.5" />
          <span>{property.propertyType}</span>
          {property.bhk > 0 && <span>• {property.bhk} BHK</span>}
        </div>

        <Link
          to={`/properties/${property._id}`}
          className="line-clamp-1 text-base font-bold text-navy-900 transition hover:text-brand-600"
        >
          {property.title}
        </Link>

        <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span className="line-clamp-1">
            {property.location?.locality}, {property.location?.city}
          </span>
        </p>

        <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
          <div className="flex items-center gap-1.5">
            <BedDouble className="h-4 w-4 text-navy-700" />
            <span>{property.bedrooms || 0} Beds</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Bath className="h-4 w-4 text-navy-700" />
            <span>{property.bathrooms || 0} Baths</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Maximize2 className="h-4 w-4 text-navy-700" />
            <span>{property.areaSqFt?.toLocaleString('en-IN')} sqft</span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2">
          <span className="truncate text-xs text-slate-500">
            By <strong className="text-slate-700">{property.agentSnapshot?.name || 'Verified Agent'}</strong>
          </span>
          <Link
            to={`/properties/${property._id}`}
            className="shrink-0 rounded-lg bg-navy-50 px-3 py-1.5 text-xs font-bold text-navy-900 transition hover:bg-navy-900 hover:text-white"
          >
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}

import { Link } from 'react-router-dom';
import { Building2, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-navy-800 bg-navy-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4 sm:px-6 lg:px-8">
        <div>
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500">
              <Building2 className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-extrabold text-white">
              Estate<span className="text-brand-400">Hub</span>
            </span>
          </Link>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            Real Estate Property Management System connecting property owners, verified agents, and homebuyers across India with transparent search, enquiries, and site visit scheduling.
          </p>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-bold uppercase tracking-wider text-white">Explore</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/buy" className="hover:text-brand-400">Buy Properties</Link></li>
            <li><Link to="/rent" className="hover:text-brand-400">Rent Properties</Link></li>
            <li><Link to="/properties?city=Vijayawada&bhk=2" className="hover:text-brand-400">2BHK in Vijayawada</Link></li>
            <li><Link to="/properties?city=Hyderabad" className="hover:text-brand-400">Properties in Hyderabad</Link></li>
            <li><Link to="/properties?city=Visakhapatnam" className="hover:text-brand-400">Properties in Vizag</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-bold uppercase tracking-wider text-white">Accounts</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/register/customer" className="hover:text-brand-400">Customer Registration</Link></li>
            <li><Link to="/register/agent" className="hover:text-brand-400">Agent / Owner Registration</Link></li>
            <li><Link to="/login" className="hover:text-brand-400">Login</Link></li>
            <li><Link to="/agent/properties/new" className="hover:text-brand-400">Post Property</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-bold uppercase tracking-wider text-white">Contact</h4>
          <ul className="space-y-2.5 text-sm text-slate-400">
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
              <span>MG Road, Benz Circle, Vijayawada, AP 520010</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-brand-400" />
              <span>+91 998 911 8386</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0 text-brand-400" />
              <span>support@estatehub.com</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} EstateHub — Real Estate Property Management System. All rights reserved.
      </div>
    </footer>
  );
}

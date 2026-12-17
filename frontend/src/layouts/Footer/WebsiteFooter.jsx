import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, UtensilsCrossed, Globe, Share2, MessageSquare } from 'lucide-react';

export default function WebsiteFooter() {
  return (
    <footer className="border-t border-divider bg-white text-body-text">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        {/* Column 1: Brand info and status */}
        <div className="space-y-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-light text-primary">
              <UtensilsCrossed className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <span className="block text-base font-semibold text-slate-900">DineFlow</span>
              <span className="block text-[11px] text-muted">Restaurant Management System</span>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-muted">
            Streamlined table QR ordering, digital menus, and effortless reservations for modern
            dining.
          </p>

          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-success-strong">
              <span className="h-2 w-2 rounded-full bg-success" />
              Open Now
            </span>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <a
              href="#facebook"
              onClick={(e) => e.preventDefault()}
              aria-label="Facebook"
              className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-divider text-muted transition-colors hover:border-primary hover:text-primary"
            >
              <Globe className="h-4 w-4" />
            </a>
            <a
              href="#instagram"
              onClick={(e) => e.preventDefault()}
              aria-label="Instagram"
              className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-divider text-muted transition-colors hover:border-primary hover:text-primary"
            >
              <Share2 className="h-4 w-4" />
            </a>
            <a
              href="#x"
              onClick={(e) => e.preventDefault()}
              aria-label="X"
              className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-divider text-muted transition-colors hover:border-primary hover:text-primary"
            >
              <MessageSquare className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Column 2: Quick links */}
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Quick Links</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-muted">
            <li><Link to="/" className="transition-colors hover:text-primary">Home</Link></li>
            <li><Link to="/menu" className="transition-colors hover:text-primary">Menu</Link></li>
            <li><Link to="/about" className="transition-colors hover:text-primary">About</Link></li>
            <li><Link to="/reservations" className="transition-colors hover:text-primary">Reservations</Link></li>
            <li><Link to="/qr-menu" className="transition-colors hover:text-primary">Scan Table QR</Link></li>
            <li><Link to="/contact" className="transition-colors hover:text-primary">Contact</Link></li>
          </ul>
        </div>

        {/* Column 3: Opening hours */}
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Opening Hours</h3>
          <div className="mt-4 space-y-3 text-sm">
            <div>
              <p className="font-medium text-slate-800">Monday – Thursday</p>
              <p className="text-muted">11:00 AM – 10:00 PM</p>
            </div>
            <div>
              <p className="font-medium text-slate-800">Friday – Saturday</p>
              <p className="text-muted">11:00 AM – 11:30 PM</p>
            </div>
            <div>
              <p className="font-medium text-slate-800">Sunday</p>
              <p className="text-muted">12:00 PM – 9:30 PM</p>
            </div>
          </div>
        </div>

        {/* Column 4: Contact details */}
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Contact Details</h3>
          <ul className="mt-4 space-y-3 text-sm text-muted">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span>4 Road,Homagama,Colombo</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-primary" />
              <span>011 12345678</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-primary" />
              <span>hello@dineflow.lk</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom copyright and legal links */}
      <div className="border-t border-divider bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-4 text-xs text-muted sm:flex-row sm:px-6 lg:px-8">
          <p>© 2026 DineFlow. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link to="/privacy-policy" className="hover:text-primary">Privacy Policy</Link>
            <Link to="/terms-of-service" className="hover:text-primary">Terms of Service</Link>
            <Link to="/cookie-policy" className="hover:text-primary">Cookie Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
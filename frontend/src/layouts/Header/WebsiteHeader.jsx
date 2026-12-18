import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, QrCode, UtensilsCrossed, ShoppingCart } from 'lucide-react';
import Button from '../../components/common/Button';

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'Menu', to: '/menu' },
  { label: 'About', to: '/about' },
  { label: 'Reservations', to: '/reservations' },
  { label: 'Contact', to: '/contact' },
  { label: 'Review', to: '/reviews' },
];

export default function WebsiteHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-30 border-b border-divider bg-white">
      <div className="mx-auto flex h-[70px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand logo and name */}
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-light text-primary">
            <UtensilsCrossed className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <span className="block text-base font-semibold text-slate-900">DineFlow</span>
            <span className="block text-[11px] text-muted">Restaurant Management System</span>
          </div>
        </Link>

        {/* Desktop navigation links */}
        <nav className="hidden items-center gap-7 md:flex">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `border-b-2 py-1 text-sm font-medium transition-colors ${
                  isActive
                    ? 'border-primary text-primary'
                    : 'border-transparent text-body-text hover:text-primary'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop action buttons using shared Button component */}
        <div className="hidden items-center gap-2.5 md:flex">
          <button
            type="button"
            onClick={() => navigate('/cart')}
            className="inline-flex h-10 w-10 items-center justify-center rounded-[6px] border border-input-border bg-white text-body-text transition-colors hover:bg-slate-50 hover:text-primary"
            aria-label="Open shopping cart"
            title="Cart"
          >
            <ShoppingCart className="h-4 w-4" />
          </button>
          <Button variant="secondary" onClick={() => navigate('/login')}>
            Sign In
          </Button>
          <Button
            variant="primary"
            icon={<QrCode />}
            onClick={() => navigate('/qr-menu')}
          >
            Scan Table QR
          </Button>
        </div>

        {/* Mobile menu toggle button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-[6px] border border-input-border text-body-text hover:bg-slate-50 md:hidden"
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-divider bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col space-y-2">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm font-medium ${
                    isActive
                      ? 'bg-primary-light text-primary'
                      : 'text-body-text hover:bg-slate-50 hover:text-primary'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            <div className="flex flex-col gap-2 pt-3">
              <Button
                variant="secondary"
                icon={<ShoppingCart />}
                className="w-full"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('/cart');
                }}
              >
                Cart
              </Button>
              <Button
                variant="secondary"
                className="w-full"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('/login');
                }}
              >
                Sign In
              </Button>
              <Button
                variant="primary"
                icon={<QrCode />}
                className="w-full"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('/qr-menu');
                }}
              >
                Scan Table QR
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
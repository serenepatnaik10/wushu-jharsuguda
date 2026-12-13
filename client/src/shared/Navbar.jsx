import { Menu, Moon, Share2, Shield, Sun, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useTheme } from './ThemeContext.jsx';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/dojos', label: 'Dojos' },
  { to: '/achievements', label: 'Achievements' },
  { to: '/news', label: 'News' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/faqs', label: 'FAQs' },
  { to: '/community', label: 'Community' },
  { to: '/contact', label: 'Contact' }
];

export function Navbar({ brandName = 'JDWA', onCopyShare }) {
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const linkClass = ({ isActive }) =>
    `px-2.5 py-1.5 rounded-md text-sm font-semibold transition-colors whitespace-nowrap ${
      isActive
        ? 'text-[var(--accent)] bg-[var(--badge-bg)]'
        : 'text-[var(--text-primary)] hover:text-[var(--accent)]'
    }`;

  return (
    <header
      className="sticky top-0 z-40 border-b border-[var(--border-subtle)] backdrop-blur-md"
      style={{ backgroundColor: 'var(--bg-nav)' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          <Link to="/" className="flex items-center gap-2.5 shrink-0" onClick={() => setMobileOpen(false)}>
            <img src="/images/logo-jdwa.svg" alt="JDWA Logo" className="w-9 h-9 rounded-lg" />
            <div className="leading-tight">
              <span className="font-display text-xl tracking-wide text-[var(--accent)] block">{brandName}</span>
              <span className="hidden sm:block text-xs text-[var(--text-muted)]">Jharsuguda Wushu</span>
            </div>
          </Link>

          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.to === '/'} className={linkClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              className="jdwa-btn-outline inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              <span className="hidden sm:inline">{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>

            <button
              type="button"
              onClick={onCopyShare}
              aria-label="Share website link"
              className="jdwa-btn-primary hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs"
            >
              <Share2 className="w-4 h-4" />
              <span>Share</span>
            </button>

            <Link
              to="/admin"
              className="jdwa-btn-outline hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Admin</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="lg:hidden p-2 rounded-lg border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)]"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Navigation */}
        {mobileOpen && (
          <nav
            aria-label="Mobile navigation"
            className="lg:hidden py-3 border-t border-[var(--border-subtle)] flex flex-col gap-1"
          >
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={linkClass}
                  onClick={() => setMobileOpen(false)}
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
            <div className="flex items-center gap-2 pt-2 mt-2 border-t border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => {
                  onCopyShare?.();
                  setMobileOpen(false);
                }}
                className="jdwa-btn-primary flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-sm"
              >
                <Share2 className="w-4 h-4" /> Share Site
              </button>
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="jdwa-btn-outline flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-sm"
              >
                <Shield className="w-4 h-4" /> Admin Portal
              </Link>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}

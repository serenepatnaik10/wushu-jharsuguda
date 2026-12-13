import { Compass, Home, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SEOHead } from './SEOHead.jsx';

export function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <SEOHead title="Page Not Found" description="The page you requested could not be found on the Jharsuguda District Wushu Association website." />
      <div className="jdwa-surface rounded-2xl p-8 w-full max-w-md flex flex-col items-center gap-4 text-center">
        <span className="text-xs font-bold uppercase tracking-widest text-[var(--accent)]">Error 404</span>
        <h1 className="font-display text-3xl text-[var(--text-primary)]">Page not found</h1>
        <p className="text-sm text-[var(--text-muted)]">
          The page you are looking for may have moved, or the link may be incorrect.
        </p>
        <div className="flex flex-wrap justify-center gap-2 pt-1">
          <Link to="/" className="jdwa-btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm">
            <Home className="w-4 h-4" /> <span>Go to Home</span>
          </Link>
          <Link to="/dojos" className="jdwa-btn-outline inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm">
            <Compass className="w-4 h-4" /> <span>Explore Dojos</span>
          </Link>
          <Link to="/admin" className="jdwa-btn-outline inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm">
            <Shield className="w-4 h-4" /> <span>Admin Portal</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { HomePage } from './modules/public/HomePage.jsx';
import { AuthProvider } from './shared/AuthContext.jsx';
import { NotFoundPage } from './shared/NotFoundPage.jsx';
import { PublicLayout } from './shared/PublicLayout.jsx';
import { ThemeProvider } from './shared/ThemeContext.jsx';

const AboutPage = lazy(() => import('./modules/public/AboutPage.jsx').then((m) => ({ default: m.AboutPage })));
const AchievementsPage = lazy(() => import('./modules/public/AchievementsPage.jsx').then((m) => ({ default: m.AchievementsPage })));
const ArticleDetailPage = lazy(() => import('./modules/public/ArticleDetailPage.jsx').then((m) => ({ default: m.ArticleDetailPage })));
const CommunityPage = lazy(() => import('./modules/public/CommunityPage.jsx').then((m) => ({ default: m.CommunityPage })));
const ContactPage = lazy(() => import('./modules/public/ContactPage.jsx').then((m) => ({ default: m.ContactPage })));
const DojosPage = lazy(() => import('./modules/public/DojosPage.jsx').then((m) => ({ default: m.DojosPage })));
const FaqsPage = lazy(() => import('./modules/public/FaqsPage.jsx').then((m) => ({ default: m.FaqsPage })));
const GalleryPage = lazy(() => import('./modules/public/GalleryPage.jsx').then((m) => ({ default: m.GalleryPage })));
const NewsPage = lazy(() => import('./modules/public/NewsPage.jsx').then((m) => ({ default: m.NewsPage })));
const PhotoCreditsPage = lazy(() => import('./modules/public/PhotoCreditsPage.jsx').then((m) => ({ default: m.PhotoCreditsPage })));

const AdminLayout = lazy(() => import('./modules/admin/AdminLayout.jsx').then((m) => ({ default: m.AdminLayout })));
const AdminLoginPage = lazy(() => import('./modules/admin/AdminLoginPage.jsx').then((m) => ({ default: m.AdminLoginPage })));
const AuditLogPage = lazy(() => import('./modules/admin/AuditLogPage.jsx').then((m) => ({ default: m.AuditLogPage })));
const CollectionManager = lazy(() => import('./modules/admin/CollectionManager.jsx').then((m) => ({ default: m.CollectionManager })));
const DashboardPage = lazy(() => import('./modules/admin/DashboardPage.jsx').then((m) => ({ default: m.DashboardPage })));
const RolesUsersPage = lazy(() => import('./modules/admin/RolesUsersPage.jsx').then((m) => ({ default: m.RolesUsersPage })));
const SettingsPage = lazy(() => import('./modules/admin/SettingsPage.jsx').then((m) => ({ default: m.SettingsPage })));
const SingletonEditor = lazy(() => import('./modules/admin/SingletonEditor.jsx').then((m) => ({ default: m.SingletonEditor })));

function RouteFallback() {
  return (
    <div role="status" aria-live="polite" className="min-h-[40vh] flex items-center justify-center text-sm text-[var(--text-muted)]">
      Loading…
    </div>
  );
}

function lazyRoute(element) {
  return <Suspense fallback={<RouteFallback />}>{element}</Suspense>;
}

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={lazyRoute(<AboutPage />)} />
              <Route path="/dojos" element={lazyRoute(<DojosPage />)} />
              <Route path="/achievements" element={lazyRoute(<AchievementsPage />)} />
              <Route path="/news" element={lazyRoute(<NewsPage />)} />
              <Route path="/news/:id" element={lazyRoute(<ArticleDetailPage />)} />
              <Route path="/gallery" element={lazyRoute(<GalleryPage />)} />
              <Route path="/faqs" element={lazyRoute(<FaqsPage />)} />
              <Route path="/community" element={lazyRoute(<CommunityPage />)} />
              <Route path="/contact" element={lazyRoute(<ContactPage />)} />
              <Route path="/photo-credits" element={lazyRoute(<PhotoCreditsPage />)} />
            </Route>

            <Route path="/admin/login" element={lazyRoute(<AdminLoginPage />)} />
            <Route path="/admin" element={lazyRoute(<AdminLayout />)}>
              <Route index element={lazyRoute(<DashboardPage />)} />
              <Route path="section/:resource" element={lazyRoute(<SingletonEditor />)} />
              <Route path="collection/:resource" element={lazyRoute(<CollectionManager />)} />
              <Route path="roles-users" element={lazyRoute(<RolesUsersPage />)} />
              <Route path="settings" element={lazyRoute(<SettingsPage />)} />
              <Route path="audit-logs" element={lazyRoute(<AuditLogPage />)} />
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;

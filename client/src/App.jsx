import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AdminLayout } from './modules/admin/AdminLayout.jsx';
import { AdminLoginPage } from './modules/admin/AdminLoginPage.jsx';
import { AuditLogPage } from './modules/admin/AuditLogPage.jsx';
import { CollectionManager } from './modules/admin/CollectionManager.jsx';
import { DashboardPage } from './modules/admin/DashboardPage.jsx';
import { RolesUsersPage } from './modules/admin/RolesUsersPage.jsx';
import { SettingsPage } from './modules/admin/SettingsPage.jsx';
import { SingletonEditor } from './modules/admin/SingletonEditor.jsx';
import { AboutPage } from './modules/public/AboutPage.jsx';
import { AchievementsPage } from './modules/public/AchievementsPage.jsx';
import { ArticleDetailPage } from './modules/public/ArticleDetailPage.jsx';
import { CommunityPage } from './modules/public/CommunityPage.jsx';
import { ContactPage } from './modules/public/ContactPage.jsx';
import { DojosPage } from './modules/public/DojosPage.jsx';
import { FaqsPage } from './modules/public/FaqsPage.jsx';
import { GalleryPage } from './modules/public/GalleryPage.jsx';
import { HomePage } from './modules/public/HomePage.jsx';
import { NewsPage } from './modules/public/NewsPage.jsx';
import { AuthProvider } from './shared/AuthContext.jsx';
import { NotFoundPage } from './shared/NotFoundPage.jsx';
import { PublicLayout } from './shared/PublicLayout.jsx';
import { ThemeProvider } from './shared/ThemeContext.jsx';

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/dojos" element={<DojosPage />} />
              <Route path="/achievements" element={<AchievementsPage />} />
              <Route path="/news" element={<NewsPage />} />
              <Route path="/news/:id" element={<ArticleDetailPage />} />
              <Route path="/gallery" element={<GalleryPage />} />
              <Route path="/faqs" element={<FaqsPage />} />
              <Route path="/community" element={<CommunityPage />} />
              <Route path="/contact" element={<ContactPage />} />
            </Route>

            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="section/:resource" element={<SingletonEditor />} />
              <Route path="collection/:resource" element={<CollectionManager />} />
              <Route path="roles-users" element={<RolesUsersPage />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="audit-logs" element={<AuditLogPage />} />
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;

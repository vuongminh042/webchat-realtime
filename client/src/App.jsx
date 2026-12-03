import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import ToastContainer from './components/common/ToastContainer';
import AppShell from './components/layout/AppShell';
import { AppProvider, useApp } from './context/AppContext';
import AdminShell from './components/admin/AdminShell';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import VerifyEmailPage from './pages/auth/VerifyEmailPage';
import LegalPage from './pages/LegalPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import CallsPage from './pages/calls/CallsPage';
import ChatsPage from './pages/chat/ChatsPage';
import ContactsPage from './pages/contacts/ContactsPage';
import NotFoundPage from './pages/NotFoundPage';
import {
  NotificationAndAppearanceSettings,
  PrivacySettings,
} from './pages/settings/PrivacyAndAppearanceSettings';
import ProfileSettings from './pages/settings/ProfileSettings';
import SecuritySettings from './pages/settings/SecuritySettings';
import SettingsPage from './pages/settings/SettingsPage';

function AppRoutes() {
  const { isAuthenticated, isAuthLoading, user } = useApp();
  const homePath = user?.role === 'admin' ? '/admin/dashboard' : '/chats';
  const loading = (
    <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">
      Đang kiểm tra phiên đăng nhập...
    </div>
  );

  return (
    <Routes>
      <Route
        path="/login"
        element={isAuthLoading ? loading : isAuthenticated ? <Navigate to={homePath} replace /> : <LoginPage />}
      />
      <Route
        path="/register"
        element={isAuthLoading ? loading : isAuthenticated ? <Navigate to={homePath} replace /> : <RegisterPage />}
      />
      <Route
        path="/verify-email"
        element={isAuthLoading ? loading : isAuthenticated ? <Navigate to={homePath} replace /> : <VerifyEmailPage />}
      />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/terms" element={<LegalPage type="terms" />} />
      <Route path="/privacy-policy" element={<LegalPage type="privacy" />} />

      <Route
        path="/admin"
        element={
          isAuthLoading ? loading : !isAuthenticated ? <Navigate to="/login" replace /> :
            user?.role !== 'admin' ? <Navigate to="/chats" replace /> : <AdminShell />
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboardPage />} />
        <Route path="users" element={<AdminUsersPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
      </Route>

      <Route
        path="/"
        element={
          isAuthLoading ? loading : !isAuthenticated ? <Navigate to="/login" replace /> :
            user?.role === 'admin' ? <Navigate to="/admin/dashboard" replace /> : <AppShell />
        }
      >
        <Route index element={<Navigate to="/chats" replace />} />
        <Route path="chats" element={<ChatsPage />} />
        <Route path="contacts" element={<ContactsPage />} />
        <Route path="calls" element={<CallsPage />} />

        <Route path="settings" element={<SettingsPage />}>
          <Route index element={<Navigate to="/settings/profile" replace />} />
          <Route path="profile" element={<ProfileSettings />} />
          <Route path="security" element={<SecuritySettings />} />
          <Route path="privacy" element={<PrivacySettings />} />
          <Route path="notifications" element={<NotificationAndAppearanceSettings />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
        <ToastContainer />
      </BrowserRouter>
    </AppProvider>
  );
}

import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth';
import LoginPage from './pages/LoginPage';
import AdminLayout from './pages/admin/AdminLayout';
import PlansPage from './pages/admin/PlansPage';
import TenantsPage from './pages/admin/TenantsPage';
import TenantLayout from './pages/tenant/TenantLayout';
import OverviewPage from './pages/tenant/OverviewPage';
import ProjectsPage from './pages/tenant/ProjectsPage';
import TasksPage from './pages/tenant/TasksPage';
import ReportsPage from './pages/tenant/ReportsPage';
import AuditLogsPage from './pages/tenant/AuditLogsPage';
import MembersPage from './pages/tenant/MembersPage';
import FeatureGate from './components/FeatureGate';

export default function App() {
  const { user, booting } = useAuth();

  if (booting) return <div className="center muted">Loading…</div>;
  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  if (user.isSuperAdmin) {
    return (
      <Routes>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="plans" replace />} />
          <Route path="plans" element={<PlansPage />} />
          <Route path="tenants" element={<TenantsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route path="/app" element={<TenantLayout />}>
        <Route index element={<OverviewPage />} />
        <Route path="projects" element={<FeatureGate feature="projects"><ProjectsPage /></FeatureGate>} />
        <Route path="tasks" element={<FeatureGate feature="tasks"><TasksPage /></FeatureGate>} />
        <Route path="reports" element={<FeatureGate feature="reports"><ReportsPage /></FeatureGate>} />
        <Route path="audit-logs" element={<FeatureGate feature="audit_logs" adminOnly><AuditLogsPage /></FeatureGate>} />
        <Route path="members" element={<MembersPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/app" replace />} />
    </Routes>
  );
}

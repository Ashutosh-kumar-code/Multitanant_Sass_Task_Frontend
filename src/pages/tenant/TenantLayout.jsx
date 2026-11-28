import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../auth';
import { Alert, Badge, roleLabel } from '../../components/ui';

const NAV = [
  { to: 'projects', label: 'Projects', feature: 'projects' },
  { to: 'tasks', label: 'Tasks', feature: 'tasks' },
  { to: 'reports', label: 'Reports', feature: 'reports' },
  { to: 'audit-logs', label: 'Audit Logs', feature: 'audit_logs', adminOnly: true },
];

export default function TenantLayout() {
  const { user, memberships, activeTenant, switchTenant, tenantCtx, tenantError, hasFeature, isTenantAdmin, logout, refreshTenant } = useAuth();

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">◆ SaaS Core</div>

        {memberships.length > 0 && (
          <div className="switcher">
            <div className="side-label">Organization</div>
            <select value={activeTenant || ''} onChange={(e) => switchTenant(e.target.value)}>
              {memberships.map((m) => (
                <option key={m.tenant.slug} value={m.tenant.slug}>
                  {m.tenant.name} · {roleLabel(m.role)}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="side-label">Workspace</div>
        <NavLink to="/app" end>Overview</NavLink>
        {NAV.map((n) => {
          const locked = tenantCtx && (!hasFeature(n.feature) || (n.adminOnly && !isTenantAdmin));
          return (
            <NavLink key={n.to} to={n.to} className={({ isActive }) => `${isActive ? 'active' : ''} ${locked ? 'locked-link' : ''}`}>
              {n.label} {locked && <span title="Not available on your plan or role">🔒</span>}
            </NavLink>
          );
        })}
        <NavLink to="members">Members</NavLink>
      </aside>

      <div className="main">
        <header className="topbar">
          {tenantCtx && (
            <>
              <b>{tenantCtx.tenant.name}</b>
              <Badge tone="blue">{tenantCtx.plan.name} plan</Badge>
              <Badge tone={isTenantAdmin ? 'purple' : 'gray'}>{tenantCtx.role}</Badge>
            </>
          )}
          <div className="spacer" />
          <button className="btn sm" title="Re-fetch plan & features" onClick={refreshTenant}>↻</button>
          <span className="muted small">{user.email}</span>
          <button className="btn" onClick={logout}>Log out</button>
        </header>
        <main className="content">
          {memberships.length === 0 && <div className="card">You are not a member of any organization yet.</div>}
          {tenantError && <Alert error={tenantError} />}
          {/* key forces pages to remount (and refetch) when the tenant changes */}
          {tenantCtx && <Outlet key={tenantCtx.tenant.id} />}
        </main>
      </div>
    </div>
  );
}

import { Link } from 'react-router-dom';
import { useAuth } from '../../auth';
import { Badge } from '../../components/ui';

export default function OverviewPage() {
  const { tenantCtx, isTenantAdmin } = useAuth();
  const { tenant, plan, features, role } = tenantCtx;

  return (
    <div className="stack-lg">
      <div>
        <h1>Welcome to {tenant.name}</h1>
        <p className="muted">
          You are a <b>{role === 'TENANT_ADMIN' ? 'Tenant Admin' : 'Tenant User'}</b> here. Requests from this screen are sent
          with <code>X-Tenant-ID: {tenant.slug}</code>.
        </p>
      </div>

      <div className="card">
        <h3>Your plan: {plan.name}</h3>
        <p className="muted small">
          Member limit: {plan.maxMembers ?? 'unlimited'}. Modules are enabled per plan by the platform Super Admin.
        </p>
        <div className="feature-grid">
          {features.map((f) => {
            const hidden = f.key === 'audit_logs' && !isTenantAdmin;
            const to = f.key === 'audit_logs' ? 'audit-logs' : f.key;
            return (
              <div key={f.key} className={`feature-tile ${f.enabled ? '' : 'off'}`}>
                <div className="row between">
                  <b>{f.name}</b>
                  {f.enabled ? <Badge tone="green">Enabled</Badge> : <Badge>🔒 Locked</Badge>}
                </div>
                <p className="small muted">{f.description}</p>
                {f.enabled && !hidden && <Link to={to} className="small">Open →</Link>}
                {f.enabled && hidden && <span className="small muted">Admins only</span>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

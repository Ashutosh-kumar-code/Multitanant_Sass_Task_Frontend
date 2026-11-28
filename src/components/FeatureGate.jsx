import { useAuth } from '../auth';

/**
 * Renders children only if the tenant's plan has the feature (and, when
 * adminOnly, the user is a Tenant Admin). Otherwise shows a locked state.
 * Pure UX: the API returns 403 FEATURE_NOT_IN_PLAN regardless.
 */
export default function FeatureGate({ feature, adminOnly = false, children }) {
  const { tenantCtx, hasFeature, isTenantAdmin } = useAuth();
  if (!tenantCtx) return null;

  if (!hasFeature(feature)) {
    const meta = tenantCtx.features.find((f) => f.key === feature);
    return (
      <div className="locked card">
        <div className="lock-icon">🔒</div>
        <h2>{meta?.name ?? feature} is not in your plan</h2>
        <p className="muted">
          Your organization is on the <b>{tenantCtx.plan.name}</b> plan. Ask your platform administrator to
          upgrade, or to enable this module on your plan.
        </p>
      </div>
    );
  }

  if (adminOnly && !isTenantAdmin) {
    return (
      <div className="locked card">
        <div className="lock-icon">🛡️</div>
        <h2>Tenant Admins only</h2>
        <p className="muted">Your role in this organization doesn&apos;t allow access to this page.</p>
      </div>
    );
  }

  return children;
}

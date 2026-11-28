import { useState } from 'react';
import { api } from '../../api';
import { Alert, Badge, money, useAsync } from '../../components/ui';

/**
 * Plan × Feature matrix. Each checkbox calls
 *   PUT /admin/plans/:id/features/:key { enabled }
 * and the change applies to every tenant on that plan on their next request.
 */
export default function PlansPage() {
  const { data, error, loading, reload } = useAsync(async () => {
    const [plans, features] = await Promise.all([api('/admin/plans', { tenant: false }), api('/admin/features', { tenant: false })]);
    return { plans: plans.data, features: features.data };
  });
  const [actionError, setActionError] = useState(null);
  const [pending, setPending] = useState(null);

  async function toggle(plan, featureKey, enabled) {
    setPending(`${plan.id}:${featureKey}`);
    setActionError(null);
    try {
      await api(`/admin/plans/${plan.id}/features/${featureKey}`, { method: 'PUT', body: { enabled }, tenant: false });
      await reload();
    } catch (err) {
      setActionError(err);
    } finally {
      setPending(null);
    }
  }

  async function updatePlan(plan, patch) {
    setActionError(null);
    try {
      await api(`/admin/plans/${plan.id}`, { method: 'PATCH', body: patch, tenant: false });
      await reload();
    } catch (err) {
      setActionError(err);
    }
  }

  if (loading && !data) return <p className="muted">Loading…</p>;
  if (error) return <Alert error={error} />;
  const { plans, features } = data;

  return (
    <div className="stack-lg">
      <div>
        <h1>Plans &amp; Feature Gating</h1>
        <p className="muted">Toggle modules per plan. Backend authorization and tenant UIs update immediately.</p>
      </div>
      <Alert error={actionError} onClose={() => setActionError(null)} />

      <div className="card table-wrap">
        <table className="matrix">
          <thead>
            <tr>
              <th>Feature</th>
              {plans.map((p) => (
                <th key={p.id} className="center-text">
                  <div>{p.name} {!p.isActive && <Badge tone="red">inactive</Badge>}</div>
                  <div className="small muted">{money(p.priceCents)} · {p.tenantCount} tenant(s)</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {features.map((f) => (
              <tr key={f.key}>
                <td>
                  <b>{f.name}</b> <code className="small">{f.key}</code>
                  <div className="small muted">{f.description}</div>
                </td>
                {plans.map((p) => {
                  const on = p.features.includes(f.key);
                  return (
                    <td key={p.id} className="center-text">
                      <label className="switch">
                        <input type="checkbox" checked={on} disabled={pending === `${p.id}:${f.key}`}
                          onChange={(e) => toggle(p, f.key, e.target.checked)} />
                        <span className="slider" />
                      </label>
                    </td>
                  );
                })}
              </tr>
            ))}
            <tr>
              <td><b>Member limit</b><div className="small muted">Max members per tenant (blank = unlimited)</div></td>
              {plans.map((p) => (
                <td key={p.id} className="center-text">
                  <input key={`${p.id}-${p.maxMembers}`} className="input-sm" type="number" min="1" defaultValue={p.maxMembers ?? ''} placeholder="∞"
                    onBlur={(e) => {
                      const v = e.target.value === '' ? null : Number(e.target.value);
                      if (v !== p.maxMembers) updatePlan(p, { maxMembers: v });
                    }} />
                </td>
              ))}
            </tr>
            <tr>
              <td><b>Active</b><div className="small muted">Inactive plans can&apos;t be assigned to tenants</div></td>
              {plans.map((p) => (
                <td key={p.id} className="center-text">
                  <label className="switch">
                    <input type="checkbox" checked={p.isActive} onChange={(e) => updatePlan(p, { isActive: e.target.checked })} />
                    <span className="slider" />
                  </label>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      <CreatePlan features={features} onCreated={reload} />
    </div>
  );
}

function CreatePlan({ features, onCreated }) {
  const [form, setForm] = useState({ key: '', name: '', price: '0', maxMembers: '', featureKeys: [] });
  const [error, setError] = useState(null);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError(null);
    try {
      await api('/admin/plans', {
        method: 'POST',
        tenant: false,
        body: {
          key: form.key,
          name: form.name,
          priceCents: Math.round(Number(form.price) * 100),
          maxMembers: form.maxMembers === '' ? null : Number(form.maxMembers),
          featureKeys: form.featureKeys,
        },
      });
      setForm({ key: '', name: '', price: '0', maxMembers: '', featureKeys: [] });
      onCreated();
    } catch (err) {
      setError(err);
    }
  }

  return (
    <form className="card stack" onSubmit={submit}>
      <h3>Create plan</h3>
      <div className="row">
        <label>Key<input value={form.key} onChange={set('key')} placeholder="growth" required /></label>
        <label>Name<input value={form.name} onChange={set('name')} placeholder="Growth" required /></label>
        <label>Price (USD / month)<input type="number" min="0" step="0.01" value={form.price} onChange={set('price')} /></label>
        <label>Max members<input type="number" min="1" value={form.maxMembers} onChange={set('maxMembers')} placeholder="unlimited" /></label>
      </div>
      <div className="row wrap">
        {features.map((f) => (
          <label key={f.key} className="check">
            <input type="checkbox" checked={form.featureKeys.includes(f.key)}
              onChange={(e) => setForm({
                ...form,
                featureKeys: e.target.checked ? [...form.featureKeys, f.key] : form.featureKeys.filter((k) => k !== f.key),
              })} />
            {f.name}
          </label>
        ))}
      </div>
      <Alert error={error} />
      <div><button className="btn primary">Create plan</button></div>
    </form>
  );
}

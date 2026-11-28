import { useState } from 'react';
import { api } from '../../api';
import { Alert, Badge, fmtDate, useAsync } from '../../components/ui';

export default function TenantsPage() {
  const [search, setSearch] = useState('');
  const { data, error, reload } = useAsync(async () => {
    const q = search ? `&search=${encodeURIComponent(search)}` : '';
    const [tenants, plans] = await Promise.all([
      api(`/admin/tenants?limit=100${q}`, { tenant: false }),
      api('/admin/plans', { tenant: false }),
    ]);
    return { tenants: tenants.data, plans: plans.data };
  }, [search]);
  const [actionError, setActionError] = useState(null);

  async function patch(tenant, body) {
    setActionError(null);
    try {
      await api(`/admin/tenants/${tenant.id}`, { method: 'PATCH', body, tenant: false });
      await reload();
    } catch (err) {
      setActionError(err);
    }
  }

  if (error) return <Alert error={error} />;
  if (!data) return <p className="muted">Loading…</p>;

  return (
    <div className="stack-lg">
      <div className="row between">
        <div>
          <h1>Tenants</h1>
          <p className="muted">Assign plans, suspend or reactivate organizations.</p>
        </div>
        <input className="search" placeholder="Search name or slug…" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      <Alert error={actionError} onClose={() => setActionError(null)} />

      <div className="card table-wrap">
        <table>
          <thead>
            <tr><th>Tenant</th><th>Slug (X-Tenant-ID)</th><th>Plan</th><th>Members</th><th>Status</th><th>Created</th><th /></tr>
          </thead>
          <tbody>
            {data.tenants.map((t) => (
              <tr key={t.id}>
                <td><b>{t.name}</b></td>
                <td><code>{t.slug}</code></td>
                <td>
                  <select value={t.plan.id} onChange={(e) => patch(t, { planId: e.target.value })}>
                    {data.plans.map((p) => (
                      <option key={p.id} value={p.id} disabled={!p.isActive && p.id !== t.plan.id}>{p.name}</option>
                    ))}
                  </select>
                </td>
                <td>{t.memberCount}</td>
                <td><Badge tone={t.status === 'ACTIVE' ? 'green' : 'red'}>{t.status}</Badge></td>
                <td className="small muted">{fmtDate(t.createdAt)}</td>
                <td>
                  {t.status === 'ACTIVE'
                    ? <button className="btn danger sm" onClick={() => patch(t, { status: 'SUSPENDED' })}>Suspend</button>
                    : <button className="btn sm" onClick={() => patch(t, { status: 'ACTIVE' })}>Reactivate</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <CreateTenant plans={data.plans.filter((p) => p.isActive)} onCreated={reload} />
    </div>
  );
}

function CreateTenant({ plans, onCreated }) {
  const blank = { name: '', slug: '', planId: '', adminName: '', adminEmail: '', adminPassword: '' };
  const [form, setForm] = useState(blank);
  const [error, setError] = useState(null);
  const [ok, setOk] = useState(null);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError(null);
    setOk(null);
    try {
      const res = await api('/admin/tenants', {
        method: 'POST',
        tenant: false,
        body: {
          name: form.name,
          slug: form.slug,
          planId: form.planId || plans[0]?.id,
          admin: { name: form.adminName, email: form.adminEmail, password: form.adminPassword },
        },
      });
      setOk(`Created "${res.data.name}". ${form.adminEmail} can now log in as its Tenant Admin.`);
      setForm(blank);
      onCreated();
    } catch (err) {
      setError(err);
    }
  }

  return (
    <form className="card stack" onSubmit={submit}>
      <h3>Onboard a tenant</h3>
      <div className="row">
        <label>Organization name<input value={form.name} onChange={set('name')} placeholder="Umbrella Corp" required /></label>
        <label>Slug<input value={form.slug} onChange={set('slug')} placeholder="umbrella" required /></label>
        <label>Plan
          <select value={form.planId || plans[0]?.id || ''} onChange={set('planId')}>
            {plans.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </label>
      </div>
      <div className="row">
        <label>Admin name<input value={form.adminName} onChange={set('adminName')} required /></label>
        <label>Admin email<input type="email" value={form.adminEmail} onChange={set('adminEmail')} required /></label>
        <label>Admin password<input type="password" value={form.adminPassword} onChange={set('adminPassword')} placeholder="min 8, letter + digit" required /></label>
      </div>
      <Alert error={error} />
      {ok && <div className="success">{ok}</div>}
      <div><button className="btn primary">Create tenant</button></div>
    </form>
  );
}

import { useState } from 'react';
import { api } from '../../api';
import { useAuth } from '../../auth';
import { Alert, Badge, fmtDate, useAsync } from '../../components/ui';

export default function MembersPage() {
  const { user, tenantCtx, isTenantAdmin } = useAuth();
  const { data, error, reload } = useAsync(() => api('/tenant/members'));
  const [form, setForm] = useState({ email: '', name: '', password: '', role: 'TENANT_USER' });
  const [actionError, setActionError] = useState(null);

  async function run(fn) {
    setActionError(null);
    try {
      await fn();
      await reload();
    } catch (err) {
      setActionError(err);
    }
  }

  const add = (e) => {
    e.preventDefault();
    run(async () => {
      const body = { email: form.email, role: form.role };
      if (form.name) body.name = form.name;
      if (form.password) body.password = form.password;
      await api('/tenant/members', { method: 'POST', body });
      setForm({ email: '', name: '', password: '', role: 'TENANT_USER' });
    });
  };

  const max = tenantCtx.plan.maxMembers;
  const count = data?.data.length ?? 0;

  return (
    <div className="stack-lg">
      <div>
        <h1>Members</h1>
        <p className="muted">{count} of {max ?? '∞'} seats used on the {tenantCtx.plan.name} plan.</p>
      </div>

      {isTenantAdmin && (
        <form className="card stack" onSubmit={add}>
          <h3>Add member</h3>
          <div className="row wrap">
            <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            <input placeholder="Name (new users)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input type="password" placeholder="Password (new users)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="TENANT_USER">Tenant User</option>
              <option value="TENANT_ADMIN">Tenant Admin</option>
            </select>
            <button className="btn primary" disabled={max != null && count >= max}>Add</button>
          </div>
          {max != null && count >= max && <p className="small muted">Seat limit reached. Upgrade the plan to add more members.</p>}
        </form>
      )}

      <Alert error={error || actionError} onClose={actionError ? () => setActionError(null) : undefined} />

      <div className="card table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th>{isTenantAdmin && <th />}</tr></thead>
          <tbody>
            {data?.data.map((m) => (
              <tr key={m.id}>
                <td><b>{m.user.name}</b> {m.user.id === user.id && <Badge>you</Badge>}</td>
                <td className="small">{m.user.email}</td>
                <td>
                  {isTenantAdmin ? (
                    <select value={m.role} onChange={(e) => run(() => api(`/tenant/members/${m.id}`, { method: 'PATCH', body: { role: e.target.value } }))}>
                      <option value="TENANT_USER">Tenant User</option>
                      <option value="TENANT_ADMIN">Tenant Admin</option>
                    </select>
                  ) : <Badge tone={m.role === 'TENANT_ADMIN' ? 'purple' : 'gray'}>{m.role}</Badge>}
                </td>
                <td className="small muted">{fmtDate(m.createdAt)}</td>
                {isTenantAdmin && (
                  <td className="actions">
                    <button className="btn danger sm" onClick={() => {
                      if (confirm(`Remove ${m.user.email} from this organization?`)) run(() => api(`/tenant/members/${m.id}`, { method: 'DELETE' }));
                    }}>Remove</button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

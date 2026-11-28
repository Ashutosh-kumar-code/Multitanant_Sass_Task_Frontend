import { useState } from 'react';
import { api } from '../../api';
import { useAuth } from '../../auth';
import { Alert, Badge, Empty, fmtDate, useAsync } from '../../components/ui';

export default function ProjectsPage() {
  const { isTenantAdmin } = useAuth();
  const { data, error, reload } = useAsync(() => api('/projects?limit=100'));
  const [form, setForm] = useState({ name: '', description: '' });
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

  const create = (e) => {
    e.preventDefault();
    run(async () => {
      await api('/projects', { method: 'POST', body: { name: form.name, description: form.description || null } });
      setForm({ name: '', description: '' });
    });
  };

  return (
    <div className="stack-lg">
      <h1>Projects</h1>

      <form className="card row" onSubmit={create}>
        <input placeholder="Project name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <input placeholder="Description (optional)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <button className="btn primary">Add project</button>
      </form>

      <Alert error={error || actionError} onClose={actionError ? () => setActionError(null) : undefined} />

      <div className="card table-wrap">
        {data?.data.length === 0 ? <Empty>No projects yet.</Empty> : (
          <table>
            <thead><tr><th>Name</th><th>Status</th><th>Tasks</th><th>Created by</th><th>Created</th><th /></tr></thead>
            <tbody>
              {data?.data.map((p) => (
                <tr key={p.id}>
                  <td><b>{p.name}</b>{p.description && <div className="small muted">{p.description}</div>}</td>
                  <td><Badge tone={p.status === 'ACTIVE' ? 'green' : 'gray'}>{p.status}</Badge></td>
                  <td>{p._count.tasks}</td>
                  <td className="small">{p.createdBy?.name ?? '—'}</td>
                  <td className="small muted">{fmtDate(p.createdAt)}</td>
                  <td className="actions">
                    <button className="btn sm" onClick={() => run(() => api(`/projects/${p.id}`, {
                      method: 'PATCH', body: { status: p.status === 'ACTIVE' ? 'ARCHIVED' : 'ACTIVE' },
                    }))}>{p.status === 'ACTIVE' ? 'Archive' : 'Restore'}</button>
                    {isTenantAdmin && (
                      <button className="btn danger sm" onClick={() => {
                        if (confirm(`Delete "${p.name}" and all its tasks?`)) run(() => api(`/projects/${p.id}`, { method: 'DELETE' }));
                      }}>Delete</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {data && <p className="small muted">{data.meta.total} project(s)</p>}
    </div>
  );
}

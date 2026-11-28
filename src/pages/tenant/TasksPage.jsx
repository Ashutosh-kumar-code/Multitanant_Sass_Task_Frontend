import { useState } from 'react';
import { api } from '../../api';
import { useAuth } from '../../auth';
import { Alert, Empty, fmtDate, useAsync } from '../../components/ui';

const STATUSES = ['TODO', 'IN_PROGRESS', 'DONE'];

export default function TasksPage() {
  const { user, isTenantAdmin } = useAuth();
  const [filter, setFilter] = useState({ projectId: '', status: '' });

  const lookups = useAsync(async () => {
    const [projects, members] = await Promise.all([api('/projects?limit=100&status=ACTIVE'), api('/tenant/members')]);
    return { projects: projects.data, members: members.data };
  });

  const tasks = useAsync(() => {
    const qs = new URLSearchParams({ limit: '100' });
    if (filter.projectId) qs.set('projectId', filter.projectId);
    if (filter.status) qs.set('status', filter.status);
    return api(`/tasks?${qs}`);
  }, [filter.projectId, filter.status]);

  const [form, setForm] = useState({ projectId: '', title: '', assigneeId: '', dueDate: '' });
  const [actionError, setActionError] = useState(null);

  async function run(fn) {
    setActionError(null);
    try {
      await fn();
      await tasks.reload();
    } catch (err) {
      setActionError(err);
    }
  }

  const projects = lookups.data?.projects ?? [];
  const members = lookups.data?.members ?? [];

  const create = (e) => {
    e.preventDefault();
    run(async () => {
      await api('/tasks', {
        method: 'POST',
        body: {
          projectId: form.projectId || projects[0]?.id,
          title: form.title,
          assigneeId: form.assigneeId || null,
          dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : null,
        },
      });
      setForm({ ...form, title: '', dueDate: '' });
    });
  };

  const canEdit = (t) => isTenantAdmin || t.createdById === user.id || t.assignee?.id === user.id;

  return (
    <div className="stack-lg">
      <h1>Tasks</h1>

      {projects.length === 0 && !lookups.loading ? (
        <div className="card muted">Create an active project first to add tasks.</div>
      ) : (
        <form className="card row wrap" onSubmit={create}>
          <select value={form.projectId || projects[0]?.id || ''} onChange={(e) => setForm({ ...form, projectId: e.target.value })}>
            {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <input placeholder="Task title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <select value={form.assigneeId} onChange={(e) => setForm({ ...form, assigneeId: e.target.value })}>
            <option value="">Unassigned</option>
            {members.map((m) => <option key={m.user.id} value={m.user.id}>{m.user.name}</option>)}
          </select>
          <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
          <button className="btn primary">Add task</button>
        </form>
      )}

      <div className="row">
        <select value={filter.projectId} onChange={(e) => setFilter({ ...filter, projectId: e.target.value })}>
          <option value="">All projects</option>
          {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <select value={filter.status} onChange={(e) => setFilter({ ...filter, status: e.target.value })}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <Alert error={tasks.error || lookups.error || actionError} onClose={actionError ? () => setActionError(null) : undefined} />

      <div className="card table-wrap">
        {tasks.data?.data.length === 0 ? <Empty>No tasks match.</Empty> : (
          <table>
            <thead><tr><th>Title</th><th>Project</th><th>Assignee</th><th>Due</th><th>Status</th><th /></tr></thead>
            <tbody>
              {tasks.data?.data.map((t) => (
                <tr key={t.id}>
                  <td><b>{t.title}</b></td>
                  <td className="small">{t.project.name}</td>
                  <td className="small">{t.assignee?.name ?? <span className="muted">—</span>}</td>
                  <td className="small muted">{fmtDate(t.dueDate)}</td>
                  <td>
                    <select value={t.status} disabled={!canEdit(t)} title={canEdit(t) ? '' : 'Only the creator, assignee or an admin can update'}
                      onChange={(e) => run(() => api(`/tasks/${t.id}`, { method: 'PATCH', body: { status: e.target.value } }))}>
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td className="actions">
                    {isTenantAdmin && (
                      <button className="btn danger sm" onClick={() => run(() => api(`/tasks/${t.id}`, { method: 'DELETE' }))}>Delete</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

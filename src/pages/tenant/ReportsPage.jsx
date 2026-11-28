import { api } from '../../api';
import { Alert, useAsync } from '../../components/ui';

function Stat({ label, value, sub }) {
  return (
    <div className="card stat">
      <div className="small muted">{label}</div>
      <div className="stat-value">{value}</div>
      {sub && <div className="small muted">{sub}</div>}
    </div>
  );
}

export default function ReportsPage() {
  const { data, error } = useAsync(() => api('/reports/summary'));
  if (error) return <Alert error={error} />;
  if (!data) return <p className="muted">Loading…</p>;
  const r = data.data;
  const max = Math.max(1, r.tasks.total);

  return (
    <div className="stack-lg">
      <h1>Reports</h1>
      <div className="stats">
        <Stat label="Members" value={r.members} />
        <Stat label="Projects" value={r.projects.total} sub={`${r.projects.ACTIVE} active · ${r.projects.ARCHIVED} archived`} />
        <Stat label="Tasks" value={r.tasks.total} sub={`${r.tasks.overdue} overdue`} />
        <Stat label="Completion" value={`${r.completionRate}%`} />
      </div>

      <div className="card stack">
        <h3>Tasks by status</h3>
        {['TODO', 'IN_PROGRESS', 'DONE'].map((s) => (
          <div key={s} className="bar-row">
            <span className="bar-label small">{s}</span>
            <div className="bar"><div className={`bar-fill bar-${s}`} style={{ width: `${(r.tasks[s] / max) * 100}%` }} /></div>
            <span className="small">{r.tasks[s]}</span>
          </div>
        ))}
      </div>

      <div className="card">
        <h3>Open tasks by assignee</h3>
        {r.openTasksByAssignee.length === 0 ? <p className="muted small">No open assigned tasks.</p> : (
          <table>
            <tbody>
              {r.openTasksByAssignee.map((a) => (
                <tr key={a.userId}><td>{a.name}</td><td>{a.openTasks}</td></tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

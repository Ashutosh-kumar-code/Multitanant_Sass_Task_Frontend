import { api } from '../../api';
import { Alert, Empty, fmtDateTime, useAsync } from '../../components/ui';

export default function AuditLogsPage() {
  const { data, error } = useAsync(() => api('/audit-logs?limit=100'));

  return (
    <div className="stack-lg">
      <h1>Audit Logs</h1>
      <Alert error={error} />
      <div className="card table-wrap">
        {data?.data.length === 0 ? <Empty>No activity yet.</Empty> : (
          <table>
            <thead><tr><th>When</th><th>Who</th><th>Action</th><th>Details</th></tr></thead>
            <tbody>
              {data?.data.map((l) => (
                <tr key={l.id}>
                  <td className="small muted nowrap">{fmtDateTime(l.createdAt)}</td>
                  <td className="small">{l.actor?.name ?? 'Deleted user'}</td>
                  <td><code>{l.action}</code></td>
                  <td className="small muted mono">{l.metadata ? JSON.stringify(l.metadata) : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

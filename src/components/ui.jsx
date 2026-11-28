import { useCallback, useEffect, useState } from 'react';
import { errorText } from '../api';

/** Loads data with an async fn; re-runs when deps change. */
export function useAsync(fn, deps = []) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(fn, deps);

  const reload = useCallback(async () => {
    setState((s) => ({ ...s, loading: true }));
    try {
      setState({ data: await run(), error: null, loading: false });
    } catch (error) {
      setState({ data: null, error, loading: false });
    }
  }, [run]);

  useEffect(() => { reload(); }, [reload]);
  return { ...state, reload };
}

export function Alert({ error, onClose }) {
  if (!error) return null;
  return (
    <div className="alert">
      <span>
        {error.code && <code>{error.code}</code>} {errorText(error)}
      </span>
      {onClose && <button className="link" onClick={onClose}>✕</button>}
    </div>
  );
}

export function Badge({ children, tone = 'gray' }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

export function Empty({ children }) {
  return <div className="empty muted">{children}</div>;
}

export const roleLabel = (r) => (r === 'TENANT_ADMIN' ? 'Admin' : 'User');
export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString() : '—');
export const fmtDateTime = (d) => (d ? new Date(d).toLocaleString() : '—');
export const money = (cents) => (cents === 0 ? 'Free' : `$${(cents / 100).toFixed(2)}/mo`);

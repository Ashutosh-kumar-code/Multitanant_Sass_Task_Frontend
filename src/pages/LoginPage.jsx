import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { Alert } from '../components/ui';

const DEMO_PASSWORD = 'Password@123';
const DEMO_ACCOUNTS = [
  { email: 'superadmin@saascore.dev', label: 'Super Admin', hint: 'Manage plans, features, tenants' },
  { email: 'admin@acme.com', label: 'Acme Admin', hint: 'Starter plan: projects only' },
  { email: 'admin@globex.com', label: 'Globex Admin', hint: 'Pro plan: + tasks, reports' },
  { email: 'user@globex.com', label: 'Globex User', hint: 'Pro plan, standard user role' },
  { email: 'admin@initech.com', label: 'Initech Admin', hint: 'Enterprise: all modules' },
  { email: 'consultant@demo.com', label: 'Consultant', hint: 'Member of all 3 tenants: try switching' },
];

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function submit(e, creds) {
    e?.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const user = await login(creds?.email ?? email, creds?.password ?? password);
      navigate(user.isSuperAdmin ? '/admin' : '/app', { replace: true });
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login-wrap">
      <div className="login-card card">
        <div className="brand big">◆ SaaS Core</div>
        <p className="muted">Multi-tenant workspace: sign in</p>
        <form onSubmit={submit} className="stack">
          <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" /></label>
          <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" /></label>
          <Alert error={error} />
          <button className="btn primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        </form>
      </div>

      <div className="card demo-card">
        <h3>Demo accounts</h3>
        <p className="muted small">Password for all: <code>{DEMO_PASSWORD}</code>. Click to sign in.</p>
        <div className="demo-grid">
          {DEMO_ACCOUNTS.map((a) => (
            <button key={a.email} className="demo-btn" disabled={busy}
              onClick={() => submit(null, { email: a.email, password: DEMO_PASSWORD })}>
              <b>{a.label}</b>
              <span className="small">{a.email}</span>
              <span className="small muted">{a.hint}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

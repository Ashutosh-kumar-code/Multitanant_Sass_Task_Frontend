import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../auth';

export default function AdminLayout() {
  const { user, logout } = useAuth();
  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">◆ SaaS Core</div>
        <div className="side-label">Platform admin</div>
        <NavLink to="plans">Plans &amp; Features</NavLink>
        <NavLink to="tenants">Tenants</NavLink>
      </aside>
      <div className="main">
        <header className="topbar">
          <span className="badge badge-purple">SUPER ADMIN</span>
          <div className="spacer" />
          <span className="muted small">{user.email}</span>
          <button className="btn" onClick={logout}>Log out</button>
        </header>
        <main className="content"><Outlet /></main>
      </div>
    </div>
  );
}

/**
 * Session state: the logged-in user, their tenant memberships, the active
 * tenant, and that tenant's context (role + plan + enabled features).
 *
 * The tenant context is re-fetched whenever the active tenant changes, so
 * the UI always reflects the plan's *current* features as the backend sees
 * them. The UI only hides/locks things; the backend enforces.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, setUnauthorizedHandler, storage } from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [memberships, setMemberships] = useState([]);
  const [activeTenant, setActiveTenant] = useState(storage.tenant);
  const [tenantCtx, setTenantCtx] = useState(null);
  const [tenantError, setTenantError] = useState(null);
  const [booting, setBooting] = useState(!!storage.token);

  const logout = useCallback(() => {
    storage.token = null;
    storage.tenant = null;
    setUser(null);
    setMemberships([]);
    setActiveTenant(null);
    setTenantCtx(null);
  }, []);

  useEffect(() => setUnauthorizedHandler(logout), [logout]);

  const applySession = useCallback((data) => {
    setUser(data.user);
    setMemberships(data.memberships);
    if (data.user.isSuperAdmin) {
      storage.tenant = null;
      setActiveTenant(null);
      return;
    }
    // Keep the previously selected tenant if still a member, else pick the first.
    const slugs = data.memberships.map((m) => m.tenant.slug);
    const next = slugs.includes(storage.tenant) ? storage.tenant : slugs[0] || null;
    storage.tenant = next;
    setActiveTenant(next);
  }, []);

  // Restore the session on page load.
  useEffect(() => {
    if (!storage.token) return;
    api('/auth/me', { tenant: false })
      .then(applySession)
      .catch(() => logout())
      .finally(() => setBooting(false));
  }, [applySession, logout]);

  const login = useCallback(async (email, password) => {
    const data = await api('/auth/login', { method: 'POST', body: { email, password }, tenant: false });
    storage.token = data.token;
    applySession(data);
    return data.user;
  }, [applySession]);

  const switchTenant = useCallback((slug) => {
    storage.tenant = slug;
    setActiveTenant(slug);
  }, []);

  const refreshTenant = useCallback(async () => {
    if (!activeTenant || !user || user.isSuperAdmin) { setTenantCtx(null); return; }
    try {
      setTenantError(null);
      setTenantCtx(await api('/tenant/context'));
    } catch (err) {
      setTenantCtx(null);
      setTenantError(err);
    }
  }, [activeTenant, user]);

  useEffect(() => { refreshTenant(); }, [refreshTenant]);

  const value = useMemo(() => ({
    user, memberships, activeTenant, tenantCtx, tenantError, booting,
    login, logout, switchTenant, refreshTenant,
    hasFeature: (key) => !!tenantCtx?.features.find((f) => f.key === key)?.enabled,
    isTenantAdmin: tenantCtx?.role === 'TENANT_ADMIN',
  }), [user, memberships, activeTenant, tenantCtx, tenantError, booting, login, logout, switchTenant, refreshTenant]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

import { useCallback, useEffect, useState } from 'react';
import { AUTH_EXPIRED_EVENT } from '../api/authConfig';
import AuthAPI from '../api/modules/auth';
import { clearAuthRole, getProfileForRole, readAuthSession, setProfileForRole } from '../api/authSession';

const getRoleAuthApi = (role) => AuthAPI[role === 'gamezone' ? 'gameZone' : role];

export default function usePersistedAuth(role) {
  const [profile, setProfile] = useState(() => readAuthSession(role)?.profile ?? null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const restoreSession = async () => {
      try {
        const authApi = getRoleAuthApi(role);
        if (!authApi) throw new Error(`Unsupported authentication role: ${role}`);
        const response = await authApi.getSession();
        const cachedProfile = getProfileForRole(role);
        const restoredProfile = {
          ...(cachedProfile || {}),
          ...(response?.data || {}),
        };
        if (Object.keys(restoredProfile).length === 0) {
          clearAuthRole(role);
          if (mounted) setProfile(null);
          return;
        }

        setProfileForRole(role, restoredProfile);
        if (mounted) setProfile(restoredProfile);
      } catch (error) {
        if (error.response?.status === 401) {
          clearAuthRole(role);
          await getRoleAuthApi(role)?.logout();
          if (mounted) setProfile(null);
        }
      } finally {
        if (mounted) setIsLoading(false);
      }
    };

    restoreSession();
    return () => {
      mounted = false;
    };
  }, [role]);

  useEffect(() => {
    const eventName = AUTH_EXPIRED_EVENT[role];
    if (!eventName) return undefined;

    const handleExpired = () => {
      clearAuthRole(role);
      setProfile(null);
    };
    window.addEventListener(eventName, handleExpired);
    return () => window.removeEventListener(eventName, handleExpired);
  }, [role]);

  const logout = useCallback(() => {
    setProfile(null);
    const authApi = getRoleAuthApi(role);
    if (!authApi) {
      clearAuthRole(role);
      return Promise.resolve({ success: false, message: `Unsupported authentication role: ${role}` });
    }
    return authApi.logout();
  }, [role]);

  return {
    profile,
    setProfile,
    isLoading,
    setIsLoading,
    logout,
    isAuthenticated: Boolean(profile),
  };
}

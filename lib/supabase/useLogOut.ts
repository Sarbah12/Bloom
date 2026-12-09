import { useCallback, useState } from 'react';

import { confirm, notify } from '@/lib/platform';

import { signOut } from './auth';

/**
 * Log out of the Bloom account after asking first. Everything logged stays on
 * the phone; only cloud backup and partner sharing pause until the next login.
 */
export function useLogOut(): { logOut: () => Promise<boolean>; loggingOut: boolean } {
  const [loggingOut, setLoggingOut] = useState(false);

  const logOut = useCallback(async () => {
    const ok = await confirm(
      'Log out of Bloom?',
      'Your periods, check-ins and journal stay on this phone. Cloud backup and partner sharing pause until you log in again.',
      'Log out',
    );
    if (!ok) return false;
    setLoggingOut(true);
    try {
      await signOut();
      notify('Logged out', 'Everything you’ve logged is still on this phone. Log in again any time from Profile › Account & backup.');
      return true;
    } catch (e) {
      notify('Couldn’t log out', e instanceof Error ? e.message : String(e));
      return false;
    } finally {
      setLoggingOut(false);
    }
  }, []);

  return { logOut, loggingOut };
}

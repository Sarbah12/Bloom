/**
 * Logging out of this phone, kept free of React Native imports so it can be tested.
 *
 * Supabase's default sign-out first revokes the session on the server and, if that
 * request fails (offline, a 5xx, an unexpected gateway reply), keeps the person
 * signed in and only returns an error. That made Log out look like it did nothing.
 * Here the session on this phone is always removed, whatever the server says.
 */

export type AuthLike = {
  signOut(options: { scope: 'local' }): Promise<{ error: unknown }>;
  getSession(): Promise<{ data: { session: unknown } }>;
};

export type SessionStore = { removeItem(name: string): Promise<void> };

const listeners = new Set<() => void>();

/** Called after every log-out on this phone, so screens update straight away. */
export function onLoggedOut(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

async function hasSession(auth: AuthLike): Promise<boolean> {
  try {
    const { data } = await auth.getSession();
    return !!data.session;
  } catch {
    return false;
  }
}

export async function logOutThisDevice(auth: AuthLike, store: SessionStore, storageKey: string): Promise<void> {
  // `local` removes the session here before it asks the server to revoke it, so a
  // failed request can't keep anyone signed in. A server error is fine to ignore.
  try {
    await auth.signOut({ scope: 'local' });
  } catch {
    // Fall through: the checks below make sure the session is gone.
  }

  if (await hasSession(auth)) {
    // A refresh error can make Supabase return before it removes anything.
    // Delete the stored session ourselves.
    await Promise.all(
      [storageKey, `${storageKey}-code-verifier`, `${storageKey}-user`].map((name) => store.removeItem(name).catch(() => {})),
    );
    if (await hasSession(auth)) {
      throw new Error('Bloom couldn’t log out on this phone. Close Bloom completely, open it again and try once more.');
    }
  }

  for (const listener of [...listeners]) listener();
}

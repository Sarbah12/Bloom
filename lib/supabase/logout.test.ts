import assert from 'node:assert/strict';
import { test } from 'node:test';

import { type AuthLike, logOutThisDevice, onLoggedOut } from './logout.ts';

const KEY = 'sb-test-auth-token';

/** A fake Supabase auth client backed by a fake store, like the real one. */
function setup(behaviour: 'normal' | 'server-error' | 'keeps-session' | 'throws' | 'stuck') {
  const stored = new Map<string, string>([
    [KEY, '{"access_token":"a"}'],
    [`${KEY}-user`, '{"id":"u"}'],
  ]);
  const removed: string[] = [];
  const store = {
    async removeItem(name: string) {
      removed.push(name);
      if (behaviour !== 'stuck') stored.delete(name);
    },
  };
  const scopes: string[] = [];
  const auth: AuthLike = {
    async signOut({ scope }) {
      scopes.push(scope);
      if (behaviour === 'throws') throw new Error('network down');
      if (behaviour === 'keeps-session') return { error: new Error('refresh failed') };
      stored.delete(KEY);
      stored.delete(`${KEY}-user`);
      return { error: behaviour === 'server-error' ? new Error('500 from server') : null };
    },
    async getSession() {
      return { data: { session: stored.has(KEY) ? { access_token: 'a' } : null } };
    },
  };
  return { auth, store, stored, removed, scopes };
}

test('signs out only this phone (local scope)', async () => {
  const s = setup('normal');
  await logOutThisDevice(s.auth, s.store, KEY);
  assert.deepEqual(s.scopes, ['local']);
  assert.equal(s.stored.has(KEY), false);
  assert.deepEqual(s.removed, []);
});

test('a server error still logs out this phone', async () => {
  const s = setup('server-error');
  await logOutThisDevice(s.auth, s.store, KEY);
  assert.equal(s.stored.has(KEY), false);
});

test('when Supabase keeps the session, the stored session is deleted', async () => {
  const s = setup('keeps-session');
  await logOutThisDevice(s.auth, s.store, KEY);
  assert.equal(s.stored.has(KEY), false);
  assert.equal(s.stored.has(`${KEY}-user`), false);
  assert.ok(s.removed.includes(`${KEY}-code-verifier`));
});

test('when signOut throws, the stored session is deleted', async () => {
  const s = setup('throws');
  await logOutThisDevice(s.auth, s.store, KEY);
  assert.equal(s.stored.has(KEY), false);
});

test('tells listeners after logging out', async () => {
  const s = setup('keeps-session');
  let calls = 0;
  const stop = onLoggedOut(() => calls++);
  await logOutThisDevice(s.auth, s.store, KEY);
  stop();
  await logOutThisDevice(setup('normal').auth, s.store, KEY);
  assert.equal(calls, 1);
});

test('reports an error, and tells no one, if the session cannot be removed', async () => {
  const s = setup('stuck');
  // 'stuck' never deletes, and signOut leaves the session too.
  s.auth.signOut = async () => ({ error: new Error('refresh failed') });
  let calls = 0;
  const stop = onLoggedOut(() => calls++);
  await assert.rejects(logOutThisDevice(s.auth, s.store, KEY), /couldn’t log out/);
  stop();
  assert.equal(calls, 0);
});

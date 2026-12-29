
const enc = new TextEncoder();
const cookieName = 'nsa_admin';

function b64(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/,'');
}

async function sign(value, secret) {
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );

  return b64(
    await crypto.subtle.sign('HMAC', key, enc.encode(value))
  );
}

export async function sessionCookie(secret) {
  const exp = Date.now() + 8 * 60 * 60 * 1000;
  const payload = String(exp);
  const sig = await sign(payload, secret);

  return `${cookieName}=${payload}.${sig}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=28800`;
}

export async function isAdmin(request, secret) {
  if (!secret) return false;

  const raw = request.headers.get('Cookie') || '';

  const item = raw
    .split(';')
    .map(x => x.trim())
    .find(x => x.startsWith(cookieName + '='));

  if (!item) return false;

  const token = item.slice(cookieName.length + 1);
  const [exp, sig] = token.split('.');

  if (!exp || !sig || Number(exp) < Date.now()) {
    return false;
  }

  return (await sign(exp, secret)) === sig;
}

export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...headers
    }
  });
}

export function cookieClear() {
  return `${cookieName}=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0`;
}

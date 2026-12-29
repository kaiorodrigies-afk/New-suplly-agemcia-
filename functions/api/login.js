
import { json, sessionCookie } from './utils.js';

export async function onRequestPost({ request, env }) {
  try {
    if (!env.ADMIN_PASSWORD) {
      return json({
        error: 'Configure ADMIN_PASSWORD nos Secrets do Cloudflare.'
      }, 503);
    }

    const body = await request.json();

    if (
      typeof body.password !== 'string' ||
      body.password.length > 200
    ) {
      return json({ error: 'Dados inválidos.' }, 400);
    }

    if (body.password !== env.ADMIN_PASSWORD) {
      return json({ error: 'Chave incorreta.' }, 401);
    }

    return json(
      { ok: true },
      200,
      { 'Set-Cookie': await sessionCookie(env.ADMIN_PASSWORD) }
    );

  } catch {
    return json({ error: 'Requisição inválida.' }, 400);
  }
}

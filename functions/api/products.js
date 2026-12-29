
import { json, isAdmin } from './utils.js';

function row(r) {
  return {
    ...r,
    images: JSON.parse(r.images || '[]')
  };
}

export async function onRequestGet({ env }) {
  try {
    const { results = [] } = await env.DB
      .prepare('SELECT * FROM products ORDER BY updated DESC')
      .all();

    return json(results.map(row));
  } catch {
    return json({ error: 'Banco de dados não configurado.' }, 503);
  }
}

export async function onRequestPost({ request, env }) {
  if (!await isAdmin(request, env.ADMIN_PASSWORD)) {
    return json({ error: 'Acesso não autorizado.' }, 401);
  }

  try {
    const p = await request.json();

    if (!p.name?.trim()) {
      return json({ error: 'Informe o nome do produto.' }, 400);
    }

    const id = p.id || crypto.randomUUID();
    const updated = Date.now();
    const images = Array.isArray(p.images)
      ? p.images.slice(0, 5)
      : [];

    await env.DB.prepare(`
      INSERT INTO products
      (id, name, price, installments, condition, status, description, images, updated)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
      name=excluded.name,
      price=excluded.price,
      installments=excluded.installments,
      condition=excluded.condition,
      status=excluded.status,
      description=excluded.description,
      images=excluded.images,
      updated=excluded.updated
    `).bind(
      id,
      p.name.trim(),
      p.price || '',
      p.installments || '',
      p.condition || 'Novo',
      p.status || 'Disponível',
      p.description || '',
      JSON.stringify(images),
      updated
    ).run();

    return json({ ok: true, id });

  } catch {
    return json({
      error: 'Não foi possível salvar. Verifique o banco.'
    }, 500);
  }
}

export async function onRequestDelete({ request, env }) {
  if (!await isAdmin(request, env.ADMIN_PASSWORD)) {
    return json({ error: 'Acesso não autorizado.' }, 401);
  }

  try {
    const id = new URL(request.url).searchParams.get('id');

    if (!id) {
      return json({ error: 'ID ausente.' }, 400);
    }

    const item = await env.DB
      .prepare('SELECT images FROM products WHERE id=?')
      .bind(id)
      .first();

    if (item) {
      for (const key of JSON.parse(item.images || '[]')) {
        if (typeof key === 'string' && key.startsWith('/images/')) {
          await env.IMAGES.delete(key.slice(8));
        }
      }
    }

    await env.DB
      .prepare('DELETE FROM products WHERE id=?')
      .bind(id)
      .run();

    return json({ ok: true });

  } catch {
    return json({ error: 'Não foi possível excluir.' }, 500);
  }
}

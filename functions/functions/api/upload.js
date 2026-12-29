
import { json, isAdmin } from './utils.js';

export async function onRequestPost({ request, env }) {
  if (!await isAdmin(request, env.ADMIN_PASSWORD)) {
    return json({ error: 'Acesso não autorizado.' }, 401);
  }

  try {
    const form = await request.formData();
    const file = form.get('file');

    if (!(file instanceof File) || !file.type.startsWith('image/')) {
      return json({ error: 'Envie um arquivo de imagem.' }, 400);
    }

    if (file.size > 5 * 1024 * 1024) {
      return json({ error: 'Cada imagem deve ter no máximo 5 MB.' }, 400);
    }

    const ext = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
      'image/gif': 'gif'
    }[file.type];

    if (!ext) {
      return json({ error: 'Formato permitido: JPG, PNG, WEBP ou GIF.' }, 400);
    }

    const key = `products/${crypto.randomUUID()}.${ext}`;

    await env.IMAGES.put(key, file.stream(), {
      httpMetadata: {
        contentType: file.type,
        cacheControl: 'public, max-age=31536000, immutable'
      }
    });

    return json({ key: `/images/${key}` });

  } catch (error) {
    return json({ error: 'Falha ao enviar imagem. Verifique o R2.' }, 500);
  }
}

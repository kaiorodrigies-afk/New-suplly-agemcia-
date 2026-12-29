
import * as products from "./functions/api/products.js";
import * as login from "./functions/api/login.js";
import * as logout from "./functions/api/logout.js";
import * as upload from "./functions/api/upload.js";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;

    try {
      if (path === "/api/products") {
        if (method === "GET" && products.onRequestGet) {
          return await products.onRequestGet({ request, env });
        }

        if (method === "POST" && products.onRequestPost) {
          return await products.onRequestPost({ request, env });
        }

        if (method === "DELETE" && products.onRequestDelete) {
          return await products.onRequestDelete({ request, env });
        }
      }

      if (path === "/api/login" && method === "POST") {
        return await login.onRequestPost({ request, env });
      }

      if (path === "/api/logout" && method === "POST") {
        return await logout.onRequestPost({ request, env });
      }

      if (path === "/api/upload" && method === "POST") {
        return await upload.onRequestPost({ request, env });
      }

      if (path.startsWith("/images/") && method === "GET") {
        const key = path.slice("/images/".length);
        const object = await env.IMAGES.get(key);

        if (!object) {
          return new Response("Imagem não encontrada", { status: 404 });
        }

        return new Response(object.body, {
          headers: {
            "Content-Type": object.httpMetadata?.contentType || "application/octet-stream",
            "Cache-Control": "public, max-age=31536000, immutable"
          }
        });
      }

      if (env.ASSETS) {
        return await env.ASSETS.fetch(request);
      }

      return new Response("Página não encontrada", { status: 404 });

    } catch (error) {
      return Response.json(
        { error: "Erro interno do servidor." },
        { status: 500 }
      );
    }
  }
};

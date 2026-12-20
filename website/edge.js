// GitHub Pages serves a project subdirectory. Forward only public static paths.
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (!["GET", "HEAD"].includes(request.method))
      return new Response(null, { status: 405 });
    if (url.hostname !== "nodeunion.net" || url.protocol !== "https:") {
      url.host = "nodeunion.net";
      url.protocol = "https:";
      return Response.redirect(url.href, 301);
    }
    if (
      !/^\/[a-zA-Z0-9._/-]*$/.test(url.pathname) ||
      url.pathname.includes("//")
    )
      return new Response(null, { status: 404 });
    // The origin has no personalized responses. Ignore campaign parameters.
    const key = new Request("https://nodeunion.net" + url.pathname);
    const cache = caches.default;
    const hit = await cache.match(key);
    if (hit) return request.method === "HEAD" ? new Response(null, hit) : hit;
    const response = await fetch(
      "https://maiyulao.github.io/NodeUnion" + url.pathname,
      { method: request.method, redirect: "manual" },
    );
    if (response.status >= 300 && response.status < 400) {
      const target = new URL(response.headers.get("location"), response.url);
      if (
        target.origin !== "https://maiyulao.github.io" ||
        !target.pathname.startsWith("/NodeUnion/")
      )
        return new Response(null, { status: 502 });
      url.pathname = target.pathname.slice("/NodeUnion".length);
      return Response.redirect(url.href, 301);
    }
    const out = new Response(response.body, response);
    out.headers.set("X-Content-Type-Options", "nosniff");
    out.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    if (request.method === "GET" && response.status === 200) {
      const asset = /\.(webp|png|jpg)$/.test(url.pathname);
      out.headers.set(
        "Cache-Control",
        asset ? "public, max-age=604800" : "public, max-age=60, s-maxage=180",
      );
      ctx.waitUntil(cache.put(key, out.clone()));
    }
    return out;
  },
};

// Serves the static snapshot in public/. WordPress addressed pages by query
// string (/?p=353, /?tag=clojure&paged=2); the snapshot keeps each page at a
// path built from those parameters (/p/353/, /paged/2/tag/clojure/), so old
// links are redirected there.

const BLOG_HOST = "blog.mezeske.com";
const PAGE_KEYS = new Set(["p", "page_id", "cat", "tag", "m", "author", "paged", "attachment_id"]);

function snapshotPath(searchParams) {
  const params = new Map();
  for (const [key, value] of searchParams) {
    if (PAGE_KEYS.has(key) && value !== "" && !params.has(key)) {
      params.set(key, value);
    }
  }
  if (params.size === 0) {
    return searchParams.has("feed") ? "/feed.xml" : "/";
  }
  const segments = [...params.keys()].sort().map((key) => `${key}/${encodeURIComponent(params.get(key))}`);
  return `/${segments.join("/")}/`;
}

// Static assets ignore Range, so a player could not seek before a song had
// fully loaded. The songs are a few megabytes, so slicing in memory is fine.
async function withRangeSupport(request, response) {
  const headers = new Headers(response.headers);
  headers.set("Accept-Ranges", "bytes");
  const match = /^bytes=(\d*)-(\d*)$/.exec((request.headers.get("Range") ?? "").trim());
  if (response.status !== 200 || !match || (match[1] === "" && match[2] === "")) {
    return new Response(response.body, { status: response.status, headers });
  }
  const body = await response.arrayBuffer();
  const size = body.byteLength;
  const start = match[1] === "" ? Math.max(0, size - Number(match[2])) : Number(match[1]);
  const end = match[1] === "" || match[2] === "" ? size - 1 : Math.min(Number(match[2]), size - 1);
  if (start > end) {
    headers.set("Content-Range", `bytes */${size}`);
    return new Response(null, { status: 416, headers });
  }
  headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  headers.set("Content-Length", String(end - start + 1));
  return new Response(body.slice(start, end + 1), { status: 206, headers });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.hostname === "mezeske.com" || url.hostname === "www.mezeske.com") {
      return Response.redirect(`https://${BLOG_HOST}${url.pathname}${url.search}`, 301);
    }

    if (url.protocol === "http:" && url.hostname === BLOG_HOST) {
      return Response.redirect(`https://${BLOG_HOST}${url.pathname}${url.search}`, 301);
    }

    if (url.search !== "" && (url.pathname === "/" || url.pathname === "/index.php")) {
      return Response.redirect(`${url.origin}${snapshotPath(url.searchParams)}`, 301);
    }

    const response = await env.ASSETS.fetch(request);
    if (url.pathname.startsWith("/audio/")) {
      return withRangeSupport(request, response);
    }
    return response;
  },
};

import { Hono } from "hono";
import type { WorkerBindings } from "../lib/db.ts";

/** Reads "bytes=start-end". Null means the header is not a single range this route understands. */
function parseRange(header: string, size: number): { start: number; end: number } | null {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!match || (!match[1] && !match[2])) return null;
  if (!match[1]) return { start: Math.max(size - Number(match[2]), 0), end: size - 1 };
  const last = match[2] ? Number(match[2]) : size - 1;
  return { start: Number(match[1]), end: Math.min(last, size - 1) };
}

/**
 * Narration audio. Static hosting always answers with the whole file, but browsers need byte
 * ranges to jump to another time, and Safari may refuse to play without them.
 */
export const audioRoutes = new Hono<{ Bindings: WorkerBindings }>().get("/audio/*", async (c) => {
  const rangeHeader = c.req.header("range");
  const request = new Request(c.req.url, { headers: c.req.raw.headers });
  request.headers.delete("range");
  request.headers.delete("if-range");
  if (rangeHeader) {
    request.headers.delete("if-none-match");
    request.headers.delete("if-modified-since");
  }

  const asset = await c.env.ASSETS.fetch(request);
  if (asset.status === 304) return asset;
  // A missing file comes back as the page itself, because the site is a single-page app.
  if (!asset.ok || !asset.headers.get("content-type")?.startsWith("audio/")) {
    return c.json({ error: "Audio not found" }, 404);
  }

  const headers = new Headers(asset.headers);
  headers.set("Accept-Ranges", "bytes");
  // The player adds the file's hash as ?v=, so that address never changes content.
  headers.set(
    "Cache-Control",
    c.req.query("v") ? "public, max-age=31536000, immutable" : "public, max-age=3600",
  );

  const ifRange = c.req.header("if-range");
  if (!rangeHeader || (ifRange && ifRange !== headers.get("etag"))) {
    return new Response(asset.body, { status: 200, headers });
  }

  const file = await asset.arrayBuffer();
  const range = parseRange(rangeHeader, file.byteLength);
  if (!range) return new Response(file, { status: 200, headers });
  headers.delete("content-length");
  if (range.start > range.end) {
    headers.set("Content-Range", `bytes */${file.byteLength}`);
    return new Response(null, { status: 416, headers });
  }
  headers.set("Content-Range", `bytes ${range.start}-${range.end}/${file.byteLength}`);
  return new Response(file.slice(range.start, range.end + 1), { status: 206, headers });
});

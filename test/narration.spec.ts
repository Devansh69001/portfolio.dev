import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vitest";
import app from "../src/worker/index.ts";
import manifest from "../src/client/narration/manifest.json";
import { parseScript } from "../src/client/narration/script.ts";
import type { PublicPortfolioPayload } from "../src/shared/types.ts";

const SCRIPTS = import.meta.glob<string>("../src/client/narration/scripts/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});
const AUDIO_FILES = Object.keys(import.meta.glob("../public/audio/**/*.mp3", { query: "?url" })).map((path) =>
  path.replace("../public", ""),
);
const tracks = Object.entries(manifest.tracks);

async function shortHash(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("").slice(0, 12);
}

/** Matches Python's json.dumps, which generate.py uses for the hash. */
const pythonJson = (sections: string[][]) =>
  `[${sections.map((pair) => `[${pair.map((text) => JSON.stringify(text)).join(", ")}]`).join(", ")}]`;

describe("Narration", () => {
  it("has one recording for every part of every script, and no unused audio", () => {
    const expected = Object.entries(SCRIPTS).flatMap(([path, text]) => {
      const name = path.split("/").pop()!.replace(".md", "");
      return Object.keys(parseScript(text)).map((part) => `${name}/${part}`);
    });
    expect(tracks.map(([id]) => id).sort()).toEqual(expected.sort());
    expect(tracks.map(([, track]) => track.src).sort()).toEqual(AUDIO_FILES.sort());
  });

  it("has a transcript that still matches the recording", async () => {
    for (const [id, track] of tracks) {
      const [name, part] = id.split("/") as [string, "overview" | "detailed"];
      const sections = parseScript(SCRIPTS[`../src/client/narration/scripts/${name}.md`]!)[part]!;
      expect(await shortHash(pythonJson(sections.map((s) => [s.heading, s.text]))), id).toBe(track.script);
      expect(track.starts, id).toHaveLength(sections.length);
      expect(track.starts.every((start, i) => start > (track.starts[i - 1] ?? -1) && start < track.duration), id).toBe(true);
    }
  });

  it("covers every published project with an overview and a full walkthrough", async () => {
    const res = await exports.default.fetch(new Request("https://example.com/api/portfolio"));
    const { projects } = (await res.json()) as PublicPortfolioPayload;
    expect(projects).toHaveLength(10);
    for (const { slug } of projects) {
      expect(manifest.tracks).toHaveProperty([`${slug}/overview`]);
      expect(manifest.tracks).toHaveProperty([`${slug}/detailed`]);
    }
  });

  it("serves audio in byte ranges, so visitors can jump to any time", async () => {
    const file = new Uint8Array(1000).map((_, i) => i % 256);
    const ASSETS = {
      fetch: async (request: Request) =>
        new URL(request.url).pathname === "/audio/a.mp3"
          ? new Response(file, { headers: { "Content-Type": "audio/mpeg", ETag: '"one"' } })
          : new Response("<html></html>", { headers: { "Content-Type": "text/html" } }),
    };
    const get = (path: string, headers = {}) => app.request(path, { headers }, { ASSETS } as never);

    const whole = await get("/audio/a.mp3");
    expect([whole.status, whole.headers.get("accept-ranges")]).toEqual([200, "bytes"]);

    for (const [range, expected, first, size] of [
      ["bytes=0-1", "bytes 0-1/1000", 0, 2],
      ["bytes=900-", "bytes 900-999/1000", 900 % 256, 100],
      ["bytes=-10", "bytes 990-999/1000", 990 % 256, 10],
      ["bytes=990-5000", "bytes 990-999/1000", 990 % 256, 10],
    ] as const) {
      const part = await get("/audio/a.mp3", { Range: range });
      expect([part.status, part.headers.get("content-range")]).toEqual([206, expected]);
      const body = new Uint8Array(await part.arrayBuffer());
      expect([body[0], body.length]).toEqual([first, size]);
    }

    expect((await get("/audio/a.mp3", { Range: "bytes=1000-" })).status).toBe(416);
    expect((await get("/audio/a.mp3", { Range: "bytes=0-1", "If-Range": '"old"' })).status).toBe(200);
    expect((await get("/audio/missing.mp3")).status).toBe(404);
  });
});

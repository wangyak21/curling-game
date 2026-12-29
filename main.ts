// Button & Broom — Curling
// Tiny zero-dependency static server for local play / preview.
// Requires Node.js 22+ (runs TypeScript directly via type stripping).
//
//   node main.ts            # http://localhost:4173
//   PORT=8080 node main.ts  # custom port
//
// The game itself is a single self-contained file at game/index.html
// and also works opened straight from disk (file://) with no server.

import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT: string = join(fileURLToPath(new URL(".", import.meta.url)), "game");
const PORT: number = Number(process.env.PORT ?? 4173);

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

async function handle(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const url = new URL(req.url ?? "/", "http://localhost");
  let pathname: string = decodeURIComponent(url.pathname);
  if (pathname === "/") pathname = "/index.html";

  // Resolve inside game/ only — reject any path traversal attempt.
  const filePath: string = normalize(join(ROOT, pathname));
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403, { "content-type": "text/plain; charset=utf-8" });
    res.end("Forbidden");
    return;
  }

  try {
    const body: Buffer = await readFile(filePath);
    res.writeHead(200, {
      "content-type": MIME[extname(filePath)] ?? "application/octet-stream",
      "cache-control": "no-cache",
    });
    res.end(body);
  } catch {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("Not found");
  }
}

createServer((req, res) => {
  void handle(req, res);
}).listen(PORT, () => {
  console.log(`Button & Broom — Curling: http://localhost:${PORT}`);
});

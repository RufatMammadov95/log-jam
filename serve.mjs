import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = here;
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ttf": "font/ttf",
};

createServer(async (request, response) => {
  const pathname = new URL(request.url, "http://localhost").pathname;
  const legacyPrefix = "/html5-game";
  const projectPath = pathname === legacyPrefix || pathname === `${legacyPrefix}/`
    ? "/"
    : pathname.startsWith(`${legacyPrefix}/`)
      ? pathname.slice(legacyPrefix.length)
      : pathname;
  const normalized = projectPath === "/" ? "/index.html" : projectPath;
  const route = decodeURIComponent(normalized.endsWith("/") ? `${normalized}index.html` : normalized);
  const file = path.resolve(projectRoot, `.${route}`);
  if (!file.startsWith(projectRoot + path.sep)) {
    response.writeHead(403).end("Forbidden");
    return;
  }

  try {
    const body = await readFile(file);
    response.writeHead(200, { "Content-Type": types[path.extname(file)] ?? "application/octet-stream" });
    response.end(body);
  } catch {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Not found");
  }
}).listen(8765, "127.0.0.1", () => {
  console.log("Log Jam is ready at http://127.0.0.1:8765/");
});

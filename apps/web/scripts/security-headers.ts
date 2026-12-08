import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

const inlineScript = /<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/gi;
const scriptSrc = /<meta[^>]+content="[^"]*script-src([^;"]*)/i;

export async function checkPages(dist: string) {
  let pages = 0;
  for await (const file of new Bun.Glob("**/*.html").scan(dist)) {
    const html = await readFile(join(dist, file), "utf8");
    if (/<[^>]+\son[a-z]+\s*=/i.test(html))
      throw new Error(`Inline event handler in ${file}: the CSP blocks it`);
    const allowed = scriptSrc.exec(html)?.[1] ?? "";
    for (const [, body = ""] of html.matchAll(inlineScript)) {
      if (!body.trim()) continue;
      const hash = createHash("sha256").update(body).digest("base64");
      if (!allowed.includes(`'sha256-${hash}'`))
        throw new Error(
          `Inline script without a CSP hash in ${file}: ${body.trim().slice(0, 60)}…`,
        );
    }
    pages++;
  }
  if (!pages) throw new Error("No built HTML to check");
  console.log(
    `Security check: ${pages} HTML pages without inline handlers and with every inline script hashed`,
  );
}

if (import.meta.main) await checkPages("dist/client");

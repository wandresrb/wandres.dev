import { existsSync, statSync } from "node:fs";
import { join, normalize } from "node:path";

const raiz = join(import.meta.dirname, "..", "dist", "client");
if (!existsSync(join(raiz, "index.html"))) {
  console.error(`No hay build en ${raiz}: corre \`bun run build\` antes.`);
  process.exit(1);
}

const archivo = (ruta: string) => {
  const limpia = normalize(decodeURIComponent(ruta)).replace(
    /^(\.\.[/\\])+/,
    "",
  );
  const candidatos = [join(raiz, limpia), join(raiz, limpia, "index.html")];
  return candidatos.find((c) => existsSync(c) && statSync(c).isFile());
};

Bun.serve({
  hostname: "127.0.0.1",
  port: Number(process.env.E2E_PUERTO) || 4399,
  fetch(req) {
    const { pathname } = new URL(req.url);
    const hallado = archivo(pathname);
    if (hallado) return new Response(Bun.file(hallado));
    return new Response(Bun.file(join(raiz, "404.html")), { status: 404 });
  },
});

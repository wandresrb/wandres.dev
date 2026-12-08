import { execFileSync, spawnSync } from "node:child_process";
import { clasesDe, RUTAS, todas, type Clase } from "./catalogo";

const RAIZ_WEB = "apps/web/";
const COMUNES = [
  /^src\/components\/learn\/tema\/(StudyClaseReader|Paso|clase\.css)/,
  /^src\/components\/learn\/tema\/escenas\/(comun|fotogramas|meson-comun)\./,
  /^src\/lib\/study\/clase-control/,
  /^src\/pages\/\[route\]\//,
  /^src\/(styles|layouts)\//,
  /^(astro\.config|csp-hashes|playwright\.config|e2e\/)/,
];

const MAX_PR = 2;
const esComun = (f: string) => {
  const rel = f.startsWith(RAIZ_WEB) ? f.slice(RAIZ_WEB.length) : f;
  return COMUNES.some((r) => r.test(rel));
};

async function clasesCambiadas(archivos: string[]): Promise<Clase[]> {
  const elegidas = new Map<string, Clase>();
  const sumar = (c: Clase) => elegidas.set(`${c.ruta}/${c.slug}`, c);
  const usos = new Map<string, Clase[]>();
  const quienUsa = async (escena: string) => {
    if (!usos.has(escena)) {
      const hallados: Clase[] = [];
      for (const c of todas()) {
        const mdx = Bun.file(
          `${import.meta.dirname}/../src/content/${c.ruta}/temas/${c.slug}/tema.mdx`,
        );
        if ((await mdx.text()).includes(`<${escena}`)) hallados.push(c);
      }
      usos.set(escena, hallados);
    }
    return usos.get(escena)!;
  };
  for (const f of archivos) {
    const rel = f.startsWith(RAIZ_WEB) ? f.slice(RAIZ_WEB.length) : f;
    const tema = /^src\/content\/([^/]+)\/temas\/([^/]+)\//.exec(rel);
    if (tema && RUTAS.includes(tema[1]!)) {
      clasesDe(tema[1]!)
        .filter((c) => c.slug === tema[2])
        .forEach(sumar);
      continue;
    }
    const escena = /\/(Escena[A-Za-z0-9]+)\.(astro|tsx|css)$/.exec(rel);
    if (escena) {
      (await quienUsa(escena[1]!)).forEach(sumar);
      continue;
    }
    if (esComun(f))
      for (const r of RUTAS) {
        const primera = clasesDe(r)[0];
        if (primera) sumar(primera);
      }
  }
  return [...elegidas.values()];
}

const args = process.argv.slice(2);
const aparte = args.indexOf("--");
const propias = aparte < 0 ? args : args.slice(0, aparte);
const resto = aparte < 0 ? [] : args.slice(aparte + 1);

const siguiente = (i: number) =>
  propias[i + 1]?.startsWith("--") ? undefined : propias[i + 1];
const pedidas: string[] = [];
let base: string | undefined;
let completa = false;
let ligero = false;
for (let i = 0; i < propias.length; i++) {
  const a = propias[i]!;
  if (a === "--tema" || a === "--ruta") {
    const v = siguiente(i);
    if (!v) throw new Error(`${a} necesita un valor`);
    pedidas.push(...v.split(","));
    i++;
  } else if (a === "--todas") completa = true;
  else if (a === "--pr") ligero = true;
  else if (a === "--cambios") {
    base = siguiente(i) ?? "origin/main";
    if (siguiente(i)) i++;
  } else throw new Error(`Opción desconocida: ${a}`);
}

let clases: string;
if (completa) clases = "*";
else if (pedidas.length) clases = pedidas.join(",");
else {
  const explicita = base !== undefined;
  base ??= "origin/main";
  const git = (...a: string[]) =>
    execFileSync("git", [...a, "--"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
  const rango = (): string[] => {
    if (explicita) return [`${base}...HEAD`];
    try {
      git("rev-parse", "--verify", "--quiet", "origin/main");
      return ["origin/main...HEAD"];
    } catch {
      return ["HEAD^1", "HEAD"];
    }
  };
  let archivos: string[] = [];
  try {
    archivos = git("diff", "--name-only", ...rango())
      .split("\n")
      .filter(Boolean);
  } catch {
    console.warn(
      `No se pudo comparar con ${base}: se recorre Meson. En CI usa fetch-depth: 2.`,
    );
  }
  let cambiadas = await clasesCambiadas(archivos);
  if (ligero) {
    const infra = archivos.some((f) => esComun(f));
    cambiadas = infra
      ? clasesDe("meson").slice(0, 1)
      : cambiadas.slice(0, MAX_PR);
  }
  clases = cambiadas.length
    ? cambiadas.map((c) => `${c.ruta}/${c.slug}`).join(",")
    : ligero
      ? `meson/${clasesDe("meson")[0]!.slug}`
      : "meson";
  console.log(
    cambiadas.length
      ? `Clases tocadas frente a ${base}: ${clases}`
      : `Ningún cambio toca una clase frente a ${base}: se recorre Meson.`,
  );
}

const { status } = spawnSync("bunx", ["playwright", "test", ...resto], {
  stdio: "inherit",
  env: {
    ...process.env,
    E2E_CLASES: clases,
    ...(ligero ? { E2E_ANCHOS: "375" } : {}),
  },
});
process.exit(status ?? 1);

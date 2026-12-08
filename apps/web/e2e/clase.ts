import type { Locator, Page } from "@playwright/test";

export interface Hallazgo {
  paso: string;
  que: string;
}

export interface Recorrido {
  pasos: string[];
  clics: number;
  hallazgos: Hallazgo[];
}

interface Barra {
  paso: number;
  total: number;
  escena: number;
  escenas: number;
  siguiente: boolean;
  etiqueta: string;
}

const ISLAS = "/_server-islands/";
const LIMITE_HIDRATAR = 12_000;

export async function vigilar(page: Page, hallazgos: Hallazgo[]) {
  let paso = "(carga)";
  page.on("console", (m) => {
    if (m.type() === "error" && !m.location().url.includes(ISLAS))
      hallazgos.push({ paso, que: `consola: ${m.text().slice(0, 200)}` });
  });
  page.on("pageerror", (e) =>
    hallazgos.push({ paso, que: `excepción: ${e.message.slice(0, 200)}` }),
  );
  page.on("requestfailed", (r) =>
    hallazgos.push({ paso, que: `petición fallida: ${r.url()}` }),
  );
  page.on("response", (r) => {
    if (r.status() >= 400 && !r.url().includes(ISLAS))
      hallazgos.push({ paso, que: `HTTP ${r.status()}: ${r.url()}` });
  });
  await page.addInitScript(() => {
    (window as unknown as { __csp: string[] }).__csp = [];
    document.addEventListener("securitypolicyviolation", (e) =>
      (window as unknown as { __csp: string[] }).__csp.push(
        `${e.violatedDirective} ${e.blockedURI}`,
      ),
    );
  });
  return (nuevo: string) => {
    paso = nuevo;
  };
}

const leerBarra = (page: Page): Promise<Barra> =>
  page.evaluate(() => {
    const cuenta =
      document.querySelector("[data-cuenta]")?.textContent?.trim() ?? "";
    const m = /Paso (\d+) de (\d+)(?: · (\d+) de (\d+))?/.exec(cuenta);
    const sig = document.querySelector<HTMLButtonElement>("[data-siguiente]")!;
    return {
      paso: Number(m?.[1] ?? 0),
      total: Number(m?.[2] ?? 0),
      escena: Number(m?.[3] ?? 1),
      escenas: Number(m?.[4] ?? 1),
      siguiente: !sig.disabled,
      etiqueta: sig.textContent?.trim() ?? "",
    };
  });

const firma = (page: Page): Promise<string> =>
  page.evaluate(() => {
    const p = document.querySelector("[data-paso][data-activo]");
    const dibujo = [...(p?.querySelectorAll("svg *") ?? [])]
      .map((e) => [...e.attributes].map((a) => a.value).join(","))
      .join(";");
    return `${p?.getAttribute("data-paso")}|${p?.textContent}|${p?.querySelectorAll("*").length}|${dibujo}`;
  });

async function hidratada(page: Page): Promise<boolean> {
  await page.evaluate(() =>
    document
      .querySelectorAll("[data-paso][data-activo] astro-island[ssr]")
      .forEach((i) => i.scrollIntoView({ block: "center" })),
  );
  try {
    await page.waitForFunction(
      () => {
        const p = document.querySelector("[data-paso][data-activo]");
        return !p?.querySelector("astro-island[ssr]");
      },
      undefined,
      { timeout: LIMITE_HIDRATAR },
    );
    return true;
  } catch {
    return false;
  }
}

const desborde = (page: Page): Promise<string | null> =>
  page.evaluate(() => {
    const d = document.documentElement;
    if (d.scrollWidth > innerWidth) {
      const fuera = [...document.querySelectorAll("body *")]
        .map((e) => [e, e.getBoundingClientRect()] as const)
        .filter(([, r]) => r.width > 0 && r.right > innerWidth + 1)
        .sort(([, a], [, b]) => b.right - a.right)[0];
      const quien = fuera
        ? ` (lo más ancho: <${fuera[0].tagName.toLowerCase()} class="${(fuera[0].getAttribute("class") ?? "").slice(0, 60)}"> hasta ${Math.round(fuera[1].right)}px)`
        : "";
      return `la página mide ${d.scrollWidth}px en una ventana de ${innerWidth}px${quien}`;
    }
    const e = document.querySelector<HTMLElement>(
      "[data-paso][data-activo] .escena",
    );
    if (e && e.scrollWidth > e.clientWidth + 1)
      return `la escena mide ${e.scrollWidth}px en una caja de ${e.clientWidth}px`;
    return null;
  });

async function responderEjercicio(page: Page) {
  const ej = page.locator("[data-paso][data-activo] .ej").first();
  const opcion = ej.locator("input[type=radio], input[type=checkbox]").first();
  if (await opcion.count()) {
    await opcion.check({ force: true });
    return;
  }
  const numeros = ej.locator("input[type=number]");
  for (let i = 0; i < (await numeros.count()); i++)
    await numeros.nth(i).fill("1");
  const piezas = ej.locator("button:not([disabled])");
  if (!(await numeros.count()) && (await piezas.count()))
    await piezas.first().click();
}

const CERRADAS = ".meson-respuestas button, fieldset button, [data-opcion]";
const RESPUESTAS = [
  CERRADAS,
  "fieldset button",
  "[role=radiogroup] button",
  ".escena button, .escena [role=button], .escena svg [tabindex='0'], [data-lateral] button",
];
const NO_RESPONDEN = /Ocultar|Agregar|Reiniciar|Reproducir|Pausar/;

const tocar = (l: Locator) => l.dispatchEvent("click");

async function responderConjunto(page: Page): Promise<boolean> {
  const inicio = await leerBarra(page);
  const activo = "[data-paso][data-activo]";
  const piezas = page.locator(`${activo} [aria-pressed]:not([disabled])`);
  const n = await piezas.count();
  const confirmar = page
    .locator(`${activo} button`)
    .filter({ hasText: /^(Comprobar|Confirmar|Listo)$/ })
    .first();
  if (!n || n > 8 || !(await confirmar.count())) return false;
  const estado = async (i: number) =>
    (await piezas.nth(i).getAttribute("aria-pressed")) === "true";
  const fijar = async (quedan: Set<number>) => {
    for (let i = 0; i < n; i++)
      if ((await estado(i)) !== quedan.has(i)) await tocar(piezas.nth(i));
  };
  const subconjuntos = (k: number, desde = 0): number[][] =>
    k === 0
      ? [[]]
      : Array.from({ length: n - desde }, (_, j) => desde + j).flatMap((i) =>
          subconjuntos(k - 1, i + 1).map((r) => [i, ...r]),
        );
  for (let k = 1; k <= n; k++)
    for (const combo of subconjuntos(k)) {
      await fijar(new Set(combo));
      await tocar(confirmar);
      await page.waitForTimeout(30);
      const ahora = await leerBarra(page);
      if (
        ahora.siguiente ||
        ahora.paso !== inicio.paso ||
        ahora.escena !== inicio.escena
      )
        return true;
    }
  return false;
}

export async function responderPrediccion(page: Page): Promise<boolean> {
  const probados = new Set<string>();
  const inicio = await leerBarra(page);
  const libre = async () => {
    const ahora = await leerBarra(page);
    return (
      ahora.siguiente ||
      ahora.paso !== inicio.paso ||
      ahora.escena !== inicio.escena
    );
  };
  for (const selector of RESPUESTAS) {
    if (
      selector !== CERRADAS &&
      selector !== "fieldset button" &&
      (await responderConjunto(page))
    )
      return true;
    for (let intento = 0; intento < 16; intento++) {
      const botones = page.locator(
        `[data-paso][data-activo] :is(${selector}):not([disabled])`,
      );
      const textos = await botones.allTextContents();
      const i = (
        await Promise.all(textos.map(async (t, n) => [t.trim(), n] as const))
      ).findIndex(([t]) => !NO_RESPONDEN.test(t) && !probados.has(t));
      if (i < 0) break;
      probados.add(textos[i]!.trim());
      if (process.env.E2E_DEBUG) console.log("respuesta:", textos[i]!.trim());
      const boton = botones.nth(i);
      if (!(await boton.isVisible())) continue;
      await tocar(boton);
      const confirmar = page
        .locator("[data-paso][data-activo] button")
        .filter({ hasText: /^(Comprobar|Confirmar|Listo)$/ })
        .first();
      if (await confirmar.count()) await tocar(confirmar);
      await page.waitForTimeout(60);
      if (await libre()) return true;
    }
  }
  return libre();
}

export async function recorrer(page: Page, href: string): Promise<Recorrido> {
  const hallazgos: Hallazgo[] = [];
  const nombrar = await vigilar(page, hallazgos);
  await page.goto(href);
  await page.waitForSelector("[data-clase][data-listo]", { timeout: 15_000 });

  const pasos: string[] = [];
  let clics = 0;
  let ultimo = 0;
  const marca = (paso: string, que: string) => hallazgos.push({ paso, que });

  for (let vuelta = 0; vuelta < 800; vuelta++) {
    const id = await page.evaluate(
      () =>
        document
          .querySelector("[data-paso][data-activo]")
          ?.getAttribute("data-paso") ?? "",
    );
    nombrar(id);
    if (pasos.at(-1) !== id) {
      pasos.push(id);
      if (!(await hidratada(page)))
        marca(id, "una escena no se hidrata en 12 s");
    }
    const sobra = await desborde(page);
    if (sobra) {
      const b = await leerBarra(page);
      marca(
        id,
        `desborde horizontal en la escena ${b.escena} de ${b.escenas}: ${sobra}`,
      );
    }

    let antes = await leerBarra(page);
    if (!antes.siguiente) {
      const final =
        antes.paso === antes.total && antes.escena === antes.escenas;
      if (final) break;
      await page.waitForTimeout(400);
      antes = await leerBarra(page);
      if (!antes.siguiente) {
        const respondida = await responderPrediccion(page);
        if (!respondida) {
          marca(
            id,
            `el recorrido se detiene: «Siguiente» sigue apagado (${antes.paso}/${antes.total} · ${antes.escena}/${antes.escenas})`,
          );
          break;
        }
        antes = await leerBarra(page);
        if (!antes.siguiente) continue;
      }
    }

    if (process.env.E2E_DEBUG) console.log(id, JSON.stringify(antes));
    const posicion = antes.paso * 1000 + antes.escena;
    if (posicion < ultimo) {
      marca(
        id,
        `la clase retrocede sola: de la escena ${ultimo % 1000} del paso ${Math.floor(ultimo / 1000)} a la ${antes.escena} del paso ${antes.paso}`,
      );
      break;
    }
    ultimo = posicion;
    if (antes.etiqueta === "Comprobar") {
      await responderEjercicio(page);
      await page.locator("[data-siguiente]").click();
      clics++;
      try {
        await page.waitForFunction(
          () =>
            document
              .querySelector("[data-siguiente-texto]")
              ?.textContent?.trim() !== "Comprobar",
          undefined,
          { timeout: 4000 },
        );
      } catch {
        marca(id, "el ejercicio no se comprueba al responderlo");
        break;
      }
      continue;
    }

    const firmaAntes = await firma(page);
    await page.locator("[data-siguiente]").click();
    clics++;
    await page.waitForTimeout(150);
    const despues = await leerBarra(page);
    const firmaDespues = await firma(page);

    const mismoPaso = despues.paso === antes.paso;
    if (mismoPaso) {
      if (despues.escena !== antes.escena + 1)
        marca(
          id,
          `«Siguiente» pasó de la escena ${antes.escena} a la ${despues.escena} (de ${antes.escenas})`,
        );
      else if (firmaAntes === firmaDespues)
        marca(
          id,
          `la escena no cambia al pasar de ${antes.escena} a ${despues.escena}`,
        );
    } else {
      if (despues.paso !== antes.paso + 1)
        marca(
          id,
          `«Siguiente» saltó del paso ${antes.paso} al ${despues.paso}`,
        );
      if (antes.escena !== antes.escenas)
        marca(
          id,
          `«Siguiente» dejó el paso en la escena ${antes.escena} de ${antes.escenas}`,
        );
      if (despues.escena !== 1)
        marca(
          id,
          `el paso ${despues.paso} abre en la escena ${despues.escena}, no en la primera`,
        );
    }
  }

  const cspViolado = await page.evaluate(
    () => (window as unknown as { __csp: string[] }).__csp,
  );
  for (const v of cspViolado) marca("(csp)", `la CSP bloqueó: ${v}`);
  return { pasos, clics, hallazgos };
}

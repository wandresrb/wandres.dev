/** @jsxImportSource solid-js */
import { render } from "solid-js/web";
import type { JSX } from "solid-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { trazarUniones, unir } from "@lib/study/escenas/potencial";
import EscenaCancelar from "./EscenaCancelar";
import EscenaContador, { type Capitulo as CapContador } from "./EscenaContador";
import EscenaSaldo, { type Capitulo as CapSaldo } from "./EscenaSaldo";
import EscenaUniones, {
  lugares,
  type Capitulo as CapUniones,
} from "./EscenaUniones";

vi.mock("gsap", () => ({
  gsap: {
    set: () => {},
    to: () => {},
    fromTo: () => {},
    killTweensOf: () => {},
    timeline: () => ({ to: () => {} }),
  },
}));
vi.mock("./alg-grafica", () => ({
  crearGraficaMedida: () => ({
    pintar: () => {},
    retintar: () => {},
    medir: () => {},
    cerrar: () => {},
  }),
}));

const ANCHO = 319;
const LETRA = 7.2;

let host: HTMLDivElement;
let dispose: () => void;

const montar = (escena: () => JSX.Element) => {
  dispose = render(escena, host.querySelector("[data-escena]")!);
};
const lateral = () => host.querySelector<HTMLElement>("[data-lateral]")!;
const relato = () => lateral().textContent ?? "";
const tecla = () =>
  host.querySelector(".escena")!.dispatchEvent(
    new KeyboardEvent("keydown", {
      key: "ArrowRight",
      bubbles: true,
      composed: true,
    }),
  );
const opciones = () =>
  [...lateral().querySelectorAll("button")].filter(
    (b) =>
      !["Ocultar", "Agregar"].includes(b.textContent ?? "") &&
      b.closest("[aria-live]"),
  );

interface Caja {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  texto: string;
}

function cajaDe(t: SVGTextElement): Caja {
  const texto = t.textContent ?? "";
  const w = texto.length * LETRA;
  const x = Number(t.getAttribute("x") ?? 0);
  const y = Number(t.getAttribute("y"));
  const ancla = t.getAttribute("text-anchor");
  const x0 = ancla === "middle" ? x - w / 2 : ancla === "end" ? x - w : x;
  return { x0, x1: x0 + w, y0: y - 12, y1: y + 2, texto };
}

function legible() {
  for (const svg of host.querySelectorAll("svg[viewBox]")) {
    const fijos = (sel: string) =>
      [...svg.querySelectorAll(sel)].filter((n) => !n.closest("g[transform]"));
    const [, , ancho, alto] = svg
      .getAttribute("viewBox")!
      .split(" ")
      .map(Number);
    for (const r of fijos("rect")) {
      const x = Number(r.getAttribute("x") ?? 0);
      const w = Number(r.getAttribute("width") ?? 0);
      const y = Number(r.getAttribute("y") ?? 0);
      const h = Number(r.getAttribute("height") ?? 0);
      expect(x).toBeGreaterThanOrEqual(-1);
      expect(x + w).toBeLessThanOrEqual(ancho! + 1);
      expect(y + h).toBeLessThanOrEqual(alto! + 1);
    }
    const cajas: Caja[] = [];
    for (const t of fijos("text")) {
      const c = cajaDe(t as SVGTextElement);
      if (!c.texto) continue;
      expect(c.x0, c.texto).toBeGreaterThanOrEqual(-1);
      expect(c.x1, c.texto).toBeLessThanOrEqual(ancho! + 1);
      expect(c.y0, c.texto).toBeGreaterThanOrEqual(-1);
      expect(c.y1, c.texto).toBeLessThanOrEqual(alto! + 3);
      cajas.push(c);
    }
    for (let i = 0; i < cajas.length; i++)
      for (let j = i + 1; j < cajas.length; j++) {
        const [a, b] = [cajas[i]!, cajas[j]!];
        const pisa =
          a.x0 < b.x1 - 1 &&
          b.x0 < a.x1 - 1 &&
          a.y0 < b.y1 - 2 &&
          b.y0 < a.y1 - 2;
        expect(pisa, `«${a.texto}» pisa «${b.texto}»`).toBe(false);
      }
  }
}

function recorrer() {
  for (let vueltas = 0; vueltas < 200; vueltas += 1) {
    legible();
    for (const o of opciones()) {
      if (!opciones().length) break;
      o.click();
    }
    legible();
    const antes = relato();
    tecla();
    if (relato() === antes && !opciones().length) return;
  }
  throw new Error("La escena no termina");
}

const enviar = (valor: string) => {
  const input = host.querySelector<HTMLInputElement>("form input")!;
  input.value = valor;
  input.dispatchEvent(new InputEvent("input", { bubbles: true }));
  input
    .closest("form")!
    .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
};
const alerta = () => host.querySelector('[role="alert"]')?.textContent ?? "";
const boton = (texto: string) =>
  [...host.querySelectorAll("button")].find((b) => b.textContent === texto)!;
const tocar = (aria: string) =>
  host
    .querySelector(`[aria-label^="${aria}"]`)!
    .dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true }));
const unirEn = (x: number, y: number) => {
  tocar(`Elemento ${x},`);
  tocar(`Elemento ${y},`);
};

beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(ANCHO);
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  host = document.createElement("div");
  host.innerHTML = `<div data-paso="x"><div data-escena></div><aside data-lateral></aside></div>`;
  document.body.append(host);
});

afterEach(() => {
  dispose();
  host.remove();
  vi.restoreAllMocks();
});

describe("la clase de costo amortizado", () => {
  it.each<CapContador>(["uno", "serie", "monedas"])(
    "recorre el contador: %s",
    (c) => {
      montar(() => <EscenaContador capitulo={c} />);
      recorrer();
    },
  );

  it.each<CapSaldo>([
    "contador",
    "empieza",
    "credito",
    "pila",
    "array",
    "candidatos",
    "cuota",
    "de-uno",
  ])("recorre el libro: %s", (c) => {
    montar(() => <EscenaSaldo capitulo={c} />);
    recorrer();
  });

  it("recorre la suma que se anula", () => {
    montar(() => <EscenaCancelar />);
    recorrer();
    expect(relato()).toContain("16 − 1 + 0 = 15");
    enviar("10");
    recorrer();
    enviar("2");
    recorrer();
    enviar("11");
    expect(alerta()).toContain("entre 2 y 10");
  });

  it.each<CapUniones>(["regla", "crear", "potencial", "libre", "medida"])(
    "recorre las uniones: %s",
    (c) => {
      montar(() => <EscenaUniones capitulo={c} />);
      recorrer();
    },
  );

  it("tus bits se incrementan, y los que no sirven se rechazan", () => {
    montar(() => <EscenaContador capitulo="uno" />);
    enviar("1011");
    recorrer();
    expect(relato()).toContain("Queda 1100");
    enviar("0012");
    expect(alerta()).toContain("ceros y unos");
    enviar("111");
    expect(alerta()).toContain("bit libre");
  });

  it("la serie y las monedas aceptan el tope que anuncian", () => {
    montar(() => <EscenaContador capitulo="serie" />);
    enviar("32");
    recorrer();
    expect(relato()).toContain("32 incrementos cuestan 63");
    enviar("33");
    expect(alerta()).toContain("entre 1 y 32");
    dispose();
    montar(() => <EscenaContador capitulo="monedas" />);
    enviar("16");
    recorrer();
    expect(relato()).toContain("31 monedas gastadas de 32");
  });

  it("la pila hace lo que eliges, también vacía", () => {
    montar(() => <EscenaSaldo capitulo="pila" />);
    boton("Vaciar").click();
    boton("Sacar 3").click();
    expect(relato()).toContain("no saca nada");
    boton("Meter").click();
    boton("Meter").click();
    boton("Sacar 9").click();
    legible();
    expect(host.textContent).toContain("sacar 9");
    boton("Quitar la última").click();
    legible();
    expect(host.textContent).toContain("meter");
  });

  it("el libro tiene un tope, y lo dice", () => {
    montar(() => <EscenaSaldo capitulo="array" />);
    for (let k = 0; k < 2; k += 1) boton("Push × 4").click();
    legible();
    expect(alerta()).toContain("Caben 16");
  });

  it("el contador que empieza con ahorros acepta tus bits", () => {
    montar(() => <EscenaSaldo capitulo="empieza" />);
    recorrer();
    expect(relato()).toContain("no alcanza");
    enviar("0110");
    recorrer();
    enviar("99");
    expect(alerta()).toContain("ceros y unos");
    enviar("0111");
    for (let k = 0; k < 13; k += 1) boton("Incrementar").click();
    legible();
  });

  it("cada potencial candidato muestra su defecto", () => {
    montar(() => <EscenaSaldo capitulo="candidatos" />);
    recorrer();
    expect(relato()).toContain("no acota nada");
    boton("Φ = c − n").click();
    recorrer();
    expect(relato()).toContain("la cota no sirve");
    boton("Φ = 2n − c").click();
    recorrer();
    expect(relato()).toContain("3n da 27");
  });

  it("la cuota 3 aguanta si duplica, y ninguna si crece de uno en uno", () => {
    montar(() => <EscenaSaldo capitulo="cuota" />);
    recorrer();
    expect(relato()).toContain("en rojo en el push 5");
    boton("3").click();
    recorrer();
    expect(relato()).toContain("nunca cayó en rojo");
    dispose();
    montar(() => <EscenaSaldo capitulo="de-uno" />);
    boton("6").click();
    boton("Push × 4").click();
    boton("Push").click();
    expect(relato()).toContain("Saldo");
    recorrer();
    expect(relato()).toContain("en rojo en el push 12");
  });

  it("tus uniones reescriben lo que dice la regla, y el error se paga", () => {
    montar(() => <EscenaUniones capitulo="libre" />);
    for (const [x, y] of [
      [0, 1],
      [2, 3],
      [4, 5],
      [6, 7],
      [0, 2],
      [4, 6],
      [0, 4],
    ] as const)
      unirEn(x, y);
    expect(relato()).toContain("Reescribe 4 etiquetas");
    expect(host.textContent).toContain("12");
    expect(host.textContent).toContain("Logrado");
    unirEn(0, 1);
    expect(alerta()).toContain("mismo conjunto");
    boton("El más grande (el error)").click();
    for (let y = 1; y < 8; y += 1) unirEn(0, y);
    expect(relato()).toContain("más grande");
    expect(
      [...host.querySelectorAll(".sr-only")].at(-1)?.textContent,
    ).toContain("Logrado");
  });

  it("los elementos caben en dos filas a 375 px, se unan como se unan", () => {
    const lienzo = ANCHO - 40;
    const pasos = trazarUniones(
      8,
      [
        [0, 7],
        [1, 6],
        [0, 1],
      ],
      "pequeno",
    );
    for (const p of pasos) {
      const g = lugares(p.etiqueta, lienzo);
      expect(g.columnas).toBe(4);
      expect(new Set(g.orden.map((o) => `${o.px},${o.py}`)).size).toBe(8);
      for (const o of g.orden)
        expect(o.px + g.w).toBeLessThanOrEqual(lienzo + 0.01);
    }
    const { etiqueta } = unir([0, 1, 2, 3, 4, 5, 6, 7], 0, 7, "pequeno");
    const orden = lugares(etiqueta, lienzo).orden.map((o) => o.x);
    expect(orden.slice(0, 2)).toEqual([0, 7]);
  });

  it("un dibujo no se sale aunque la escena sea angosta", () => {
    montar(() => <EscenaSaldo capitulo="pila" />);
    for (let k = 0; k < 8; k += 1) boton("Meter").click();
    legible();
  });
});

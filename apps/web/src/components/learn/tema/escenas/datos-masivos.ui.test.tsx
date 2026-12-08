/** @jsxImportSource solid-js */
import { render } from "solid-js/web";
import type { JSX } from "solid-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import EscenaDescenso from "./EscenaDescenso";
import EscenaDisco, { type Capitulo as CapDisco } from "./EscenaDisco";
import EscenaExterno, { type Capitulo as CapExterno } from "./EscenaExterno";
import EscenaReloj, { type Capitulo as CapReloj } from "./EscenaReloj";

vi.mock("gsap", () => ({
  gsap: {
    set: () => {},
    to: () => {},
    fromTo: () => {},
    killTweensOf: () => {},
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
  const y = Number(t.getAttribute("y"));
  const w = texto.length * LETRA;
  const x = Number(t.getAttribute("x") ?? 0);
  const ancla = t.getAttribute("text-anchor");
  const x0 = ancla === "middle" ? x - w / 2 : ancla === "end" ? x - w : x;
  return { x0, x1: x0 + w, y0: y - 12, y1: y + 2, texto };
}

function legible() {
  for (const svg of host.querySelectorAll("svg[viewBox]")) {
    const [, , ancho, alto] = svg
      .getAttribute("viewBox")!
      .split(" ")
      .map(Number);
    const fuera = (el: Element) => el.closest(".pieza");
    for (const r of svg.querySelectorAll("rect")) {
      if (fuera(r)) continue;
      const x = Number(r.getAttribute("x") ?? 0);
      const w = Number(r.getAttribute("width") ?? 0);
      expect(x).toBeGreaterThanOrEqual(-2);
      expect(x + w).toBeLessThanOrEqual(ancho! + 2);
    }
    const cajas: Caja[] = [];
    for (const t of svg.querySelectorAll("text")) {
      if (fuera(t) || !t.textContent) continue;
      const c = cajaDe(t as SVGTextElement);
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
  for (let vueltas = 0; vueltas < 400; vueltas += 1) {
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

const enviar = (valor: string, k = 0) => {
  const input = host.querySelectorAll<HTMLInputElement>(
    'form input:not([type="checkbox"])',
  )[k]!;
  input.value = valor;
  input.dispatchEvent(new InputEvent("input", { bubbles: true }));
  input
    .closest("form")!
    .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
};
const alerta = () => host.querySelector('[role="alert"]')?.textContent ?? "";
const marcarError = () =>
  host.querySelector<HTMLInputElement>('input[type="checkbox"]')!.click();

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

describe("la clase de datos masivos", () => {
  it.each<CapReloj>(["cuenta", "acceso", "externo", "grado", "pasadas"])(
    "recorre el reloj: %s",
    (c) => {
      montar(() => <EscenaReloj capitulo={c} />);
      recorrer();
    },
  );

  it.each<CapDisco>(["pedir", "recorrer", "cache"])(
    "recorre el disco: %s",
    (c) => {
      montar(() => <EscenaDisco capitulo={c} />);
      recorrer();
    },
  );

  it("recorre las dos búsquedas", () => {
    montar(() => <EscenaDescenso />);
    recorrer();
    expect(relato()).toContain("Binaria 20, B-tree 3");
  });

  it.each<CapExterno>([
    "corridas",
    "mezcla",
    "completo",
    "invariante",
    "reparto",
    "union",
  ])("recorre el ordenamiento y la unión: %s", (c) => {
    montar(() => <EscenaExterno capitulo={c} />);
    recorrer();
  });

  it.each<[CapExterno, string]>([
    ["corridas", "14, 6, 2"],
    ["corridas", "24, 16, 4"],
    ["mezcla", "24, 8, 2"],
    ["mezcla", "6, 8, 2"],
    ["completo", "24, 8, 1"],
    ["completo", "23, 12, 4"],
    ["completo", "12, 4, 2"],
    ["completo", "6, 8, 2"],
    ["invariante", "14, 6, 2"],
    ["invariante", "6, 8, 2"],
    ["reparto", "8, 12, 16, 4"],
    ["reparto", "4, 6, 3, 1"],
    ["union", "8, 12, 16, 4"],
    ["union", "6, 8, 8, 2"],
  ])("tus datos en %s: %s", (c, texto) => {
    montar(() => <EscenaExterno capitulo={c} />);
    enviar(texto);
    expect(alerta()).toBe("");
    recorrer();
  });

  it("el grado se puede desperdiciar", () => {
    montar(() => <EscenaExterno capitulo="completo" />);
    enviar("24, 8, 2");
    recorrer();
    expect(relato()).toContain("Terminado: 48 transferencias");
    marcarError();
    recorrer();
    expect(relato()).toContain("Terminado: 72 transferencias");
  });

  it("dos bloques de memoria no terminan nunca", () => {
    montar(() => <EscenaExterno capitulo="completo" />);
    enviar("12, 4, 2");
    recorrer();
    expect(relato()).toContain("para siempre");
  });

  it("sin ordenar las corridas el invariante cae", () => {
    montar(() => <EscenaExterno capitulo="invariante" />);
    marcarError();
    recorrer();
    expect(relato()).toContain("ya no se cumple");
    expect(host.textContent).toContain("No");
  });

  it("un hash malo desborda la memoria", () => {
    montar(() => <EscenaExterno capitulo="union" />);
    enviar("6, 4, 6, 2");
    expect(alerta()).toBe("");
    marcarError();
    recorrer();
    expect(relato()).toContain("No cabe");
  });

  it("rechaza tamaños que no se pueden simular", () => {
    montar(() => <EscenaExterno capitulo="completo" />);
    enviar("12, 5, 2");
    expect(alerta()).toContain("múltiplo");
    enviar("99, 3, 1");
    expect(alerta()).toContain("24");
    dispose();
    montar(() => <EscenaReloj capitulo="grado" />);
    enviar("1600, 10, 10");
    expect(alerta()).toContain("3 bloques");
    dispose();
    montar(() => <EscenaDisco capitulo="pedir" />);
    enviar("99");
    expect(alerta()).toContain("entre 0 y 11");
    dispose();
    montar(() => <EscenaDescenso />);
    enviar("100, 10, 100");
    expect(alerta()).toContain("menor que N");
  });

  it.each<[CapReloj, string]>([
    ["cuenta", "10^12"],
    ["acceso", "10^6"],
    ["externo", "10^12, 10^7, 1000"],
    ["externo", "1000, 10000, 10"],
    ["grado", "5000, 100, 10"],
    ["grado", "1000, 30, 10"],
    ["pasadas", "10^5, 1000"],
    ["pasadas", "10^13, 1000"],
  ])("tus datos en el reloj, %s: %s", (c, texto) => {
    montar(() => <EscenaReloj capitulo={c} />);
    enviar(texto);
    expect(alerta()).toBe("");
    recorrer();
  });

  it.each<[CapDisco, string]>([
    ["recorrer", "32, 8, 8"],
    ["recorrer", "12, 12, 3"],
    ["recorrer", "9, 1, 1"],
    ["cache", "24, 24, 8"],
  ])("tus datos en el disco, %s: %s", (c, texto) => {
    montar(() => <EscenaDisco capitulo={c} />);
    enviar(texto);
    expect(alerta()).toBe("");
    recorrer();
  });

  it("los pedidos y los tamaños son tuyos", () => {
    montar(() => <EscenaDisco capitulo="pedir" />);
    enviar("0, 1, 2", 0);
    enviar("24, 8, 4", 1);
    recorrer();
    expect(relato()).toContain("3 peticiones, 1 transferencia");
  });
});

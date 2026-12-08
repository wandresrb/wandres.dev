/** @jsxImportSource solid-js */
import { render } from "solid-js/web";
import type { JSX } from "solid-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import EscenaChoques, { type Capitulo as CapChoques } from "./EscenaChoques";
import EscenaDuelo, { type Capitulo as CapDuelo } from "./EscenaDuelo";
import EscenaFamilia, { type Capitulo as CapFamilia } from "./EscenaFamilia";
import EscenaPerfecta, { type Capitulo as CapPerfecta } from "./EscenaPerfecta";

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

function cajaDe(t: Element): Caja {
  const texto = t.textContent ?? "";
  const w = texto.length * LETRA;
  const x = Number(t.getAttribute("x") ?? 0);
  const y = Number(t.getAttribute("y") ?? 0);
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
    expect(ancho).toBeLessThanOrEqual(ANCHO);
    for (const r of svg.querySelectorAll("rect")) {
      if (r.closest("g[transform]")) continue;
      const x = Number(r.getAttribute("x") ?? 0);
      const w = Number(r.getAttribute("width") ?? 0);
      expect(x).toBeGreaterThanOrEqual(-1);
      expect(x + w).toBeLessThanOrEqual(ancho! + 1);
    }
    const cajas: Caja[] = [];
    for (const t of svg.querySelectorAll("text")) {
      if (t.closest("g[transform]")) continue;
      const c = cajaDe(t);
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

describe("la clase de hashing universal", () => {
  it.each<CapDuelo>([
    "ataque",
    "barrido",
    "sorteo",
    "filtrada",
    "ram",
    "funcion",
  ])("recorre la tabla: %s", (c) => {
    montar(() => <EscenaDuelo capitulo={c} />);
    recorrer();
  });

  it.each<CapFamilia>(["contar", "mismas", "prueba"])(
    "recorre la familia: %s",
    (c) => {
      montar(() => <EscenaFamilia capitulo={c} />);
      recorrer();
    },
  );

  it.each<CapChoques>(["largo", "reparto", "suma", "tres"])(
    "recorre lo medido: %s",
    (c) => {
      montar(() => <EscenaChoques capitulo={c} />);
      recorrer();
    },
  );

  it.each<CapPerfecta>([
    "cuadrado",
    "construir",
    "cuenta",
    "buscar",
    "insertar",
  ])("recorre la tabla perfecta: %s", (c) => {
    montar(() => <EscenaPerfecta capitulo={c} />);
    recorrer();
  });

  it.each<[string, CapDuelo]>([
    ["3, 11, 19, 27", "ataque"],
    ["0, 1, 2, 3, 4, 5, 6, 7", "ataque"],
    ["41, 7", "barrido"],
    ["1, 0", "barrido"],
    ["10, 11, 12, 13", "sorteo"],
    ["4, 12, 20, 28, 36", "filtrada"],
    ["gato", "ram"],
    ["96", "ram"],
  ])("tus datos: %s en %s", (texto, c) => {
    montar(() => <EscenaDuelo capitulo={c} />);
    enviar(texto);
    expect(alerta()).toBe("");
    recorrer();
  });

  it("la función del ejemplo acepta otros a y b y otras claves", () => {
    montar(() => <EscenaDuelo capitulo="funcion" />);
    enviar("7, 5");
    expect(alerta()).toBe("");
    recorrer();
    enviar("0, 5, 10, 15", 1);
    expect(alerta()).toBe("");
    recorrer();
  });

  it.each<[string, CapFamilia]>([
    ["1, 14", "contar"],
    ["5, 10", "mismas"],
    ["0, 16", "prueba"],
  ])("tus claves: %s en %s", (texto, c) => {
    montar(() => <EscenaFamilia capitulo={c} />);
    enviar(texto);
    expect(alerta()).toBe("");
    recorrer();
    expect(relato()).not.toContain("NaN");
  });

  it.each<[string, CapChoques]>([
    ["10, 11, 12, 13, 14, 15, 16, 17", "largo"],
    ["1, 2", "reparto"],
    ["0, 8, 16, 24, 32, 40", "suma"],
    ["3, 11, 19", "tres"],
  ])("tus claves: %s en %s", (texto, c) => {
    montar(() => <EscenaChoques capitulo={c} />);
    enviar(texto);
    expect(alerta()).toBe("");
    recorrer();
  });

  it.each<[string, CapPerfecta]>([
    ["4, 19, 33", "cuadrado"],
    ["0, 8, 16, 24, 32, 40, 1, 2", "construir"],
    ["2, 9, 15, 22, 28", "cuenta"],
    ["33", "buscar"],
    ["32", "buscar"],
    ["19", "insertar"],
    ["33", "insertar"],
    ["14", "insertar"],
  ])("tus datos: %s en %s", (texto, c) => {
    montar(() => <EscenaPerfecta capitulo={c} />);
    enviar(texto);
    expect(alerta()).toBe("");
    recorrer();
  });

  it("rechaza claves repetidas, fuera de rango y a = 0", () => {
    montar(() => <EscenaDuelo capitulo="ataque" />);
    enviar("4, 4");
    expect(alerta()).toContain("una sola vez");
    enviar("4, 200");
    expect(alerta()).toContain("entre 0 y 96");
    dispose();
    montar(() => <EscenaDuelo capitulo="barrido" />);
    enviar("0, 5");
    expect(alerta()).toContain("al menos 1");
    dispose();
    montar(() => <EscenaDuelo capitulo="ram" />);
    enviar("árbol");
    expect(alerta()).toContain("sin tildes");
    dispose();
    montar(() => <EscenaFamilia capitulo="contar" />);
    enviar("3, 3");
    expect(alerta()).toContain("una sola vez");
    dispose();
    montar(() => <EscenaPerfecta capitulo="buscar" />);
    enviar("99");
    expect(alerta()).toContain("una sola clave");
  });

  it("la rejilla muestra 42 de 272 al final", () => {
    montar(() => <EscenaFamilia capitulo="contar" />);
    recorrer();
    expect(relato()).toContain("42 de 272");
    expect(host.querySelectorAll(".fill-gold.stroke-gold").length).toBe(42);
  });

  it("el ataque a x mod 8 deja una sola cadena", () => {
    montar(() => <EscenaDuelo capitulo="ataque" />);
    recorrer();
    expect(relato()).toContain("66 comparaciones");
  });

  it("marcar que el atacante ve el sorteo cambia el pseudocódigo", () => {
    montar(() => <EscenaDuelo capitulo="sorteo" />);
    expect(relato()).not.toContain("atacar(h)");
    const c = host.querySelector<HTMLInputElement>('input[type="checkbox"]')!;
    c.checked = true;
    c.dispatchEvent(new Event("change", { bubbles: true }));
    expect(relato()).toContain("atacar(h)");
  });
});

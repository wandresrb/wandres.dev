/** @jsxImportSource solid-js */
import { render } from "solid-js/web";
import type { JSX } from "solid-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import EscenaExpertos, { type Capitulo as CapExpertos } from "./EscenaExpertos";
import EscenaEncierro, { type Capitulo as CapEncierro } from "./EscenaEncierro";
import EscenaLider, { type Capitulo as CapLider } from "./EscenaLider";
import EscenaSorteo, { type Capitulo as CapSorteo } from "./EscenaSorteo";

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
    for (const r of svg.querySelectorAll("rect")) {
      if (r.closest("[data-cinta]") || r.closest("pattern")) continue;
      const x = Number(r.getAttribute("x") ?? 0);
      const w = Number(r.getAttribute("width") ?? 0);
      expect(x).toBeGreaterThanOrEqual(-1);
      expect(x + w).toBeLessThanOrEqual(ancho! + 1);
    }
    const cajas: Caja[] = [];
    for (const t of svg.querySelectorAll("text")) {
      if (t.closest("[data-cinta]")) continue;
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
  for (let vueltas = 0; vueltas < 300; vueltas += 1) {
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

beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(319);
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

describe("la clase de pesos multiplicativos", () => {
  it.each<CapLider>(["adversario", "secuencia"])(
    "recorre el líder: %s",
    (c) => {
      montar(() => <EscenaLider capitulo={c} />);
      recorrer();
    },
  );

  it("la apuesta avanza con tus decisiones y siempre pierdes", () => {
    montar(() => <EscenaLider capitulo="apuesta" />);
    for (let i = 0; i < 6; i += 1) {
      legible();
      boton(i % 2 ? "Digo 0" : "Digo 1").click();
      legible();
      tecla();
    }
    expect(relato()).toContain("Fallaste 6 de 6");
  });

  it.each<CapExpertos>(["ronda", "ejemplo", "reglas", "tuyo"])(
    "recorre la balanza: %s",
    (c) => {
      montar(() => <EscenaExpertos capitulo={c} />);
      recorrer();
    },
  );

  it.each([0, 1, 2])("la regla %s", (k) => {
    montar(() => <EscenaExpertos capitulo="reglas" />);
    const botones = host.querySelectorAll<HTMLButtonElement>(
      "[role=group] button",
    );
    botones[k]!.click();
    recorrer();
    expect(relato()).toContain("mejor");
  });

  it("dos expertos y ocho rondas caben", () => {
    montar(() => <EscenaExpertos capitulo="tuyo" />);
    enviar("101 100 010 011 101 100 010 011");
    expect(alerta()).toBe("");
    recorrer();
  });

  it.each<CapEncierro>(["techo", "suelo", "cuna", "cota", "suave"])(
    "recorre el encierro: %s",
    (c) => {
      montar(() => <EscenaEncierro capitulo={c} />);
      recorrer();
    },
  );

  it.each<[string, CapEncierro]>([
    ["101 100 010 011 101 100", "techo"],
    ["1100 0011 1100 0011", "suelo"],
    ["1111 0000 1111 0000", "cuna"],
    ["2, 0", "cota"],
    ["1000000, 1000", "cota"],
    ["1", "suave"],
  ])("tus datos: %s en %s", (texto, c) => {
    montar(() => <EscenaEncierro capitulo={c} />);
    enviar(texto);
    expect(alerta()).toBe("");
    recorrer();
  });

  it.each<CapSorteo>([
    "ronda",
    "duelo",
    "arrepentimiento",
    "por-ronda",
    "boost",
    "juego",
    "cuidado",
  ])("recorre el sorteo: %s", (c) => {
    montar(() => <EscenaSorteo capitulo={c} />);
    recorrer();
  });

  it.each<[string, CapSorteo]>([
    ["1", "ronda"],
    ["0, 1, 2", "ronda"],
    ["1 1 1 1 1 1", "duelo"],
    ["2", "arrepentimiento"],
    ["1 0 1 0 1 0", "boost"],
    ["1 1 1 1 1 1", "boost"],
    ["50", "juego"],
    ["20", "cuidado"],
  ])("tus datos: %s en %s", (texto, c) => {
    montar(() => <EscenaSorteo capitulo={c} />);
    enviar(texto);
    expect(alerta()).toBe("");
    recorrer();
  });

  it("lo que no se puede leer se avisa", () => {
    montar(() => <EscenaExpertos capitulo="tuyo" />);
    enviar("12 34");
    expect(alerta()).toContain("ceros y unos");
    dispose();
    montar(() => <EscenaLider capitulo="secuencia" />);
    enviar("abc");
    expect(alerta()).toContain("ceros y unos");
    dispose();
    montar(() => <EscenaEncierro capitulo="cota" />);
    enviar("1, 3");
    expect(alerta()).toContain("2 expertos");
    dispose();
    montar(() => <EscenaSorteo capitulo="ronda" />);
    enviar("7");
    expect(alerta()).toContain("entre 0 y 2");
  });

  it("una pregunta no enseña la respuesta", () => {
    montar(() => <EscenaExpertos capitulo="ejemplo" />);
    for (let i = 0; i < 10 && !opciones().length; i += 1) tecla();
    expect(opciones().length).toBeGreaterThan(0);
    const dato = [...host.querySelectorAll(".escena-estacion")].find((d) =>
      d.textContent?.startsWith("Predice"),
    );
    expect(dato?.textContent).toBe("Predice?");
  });
});

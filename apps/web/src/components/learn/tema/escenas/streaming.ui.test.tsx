/** @jsxImportSource solid-js */
import { render } from "solid-js/web";
import type { JSX } from "solid-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import EscenaCountMin, { type Capitulo as CapCountMin } from "./EscenaCountMin";
import EscenaErrorMedido, {
  type Capitulo as CapMedido,
} from "./EscenaErrorMedido";
import EscenaRegistros, {
  type Capitulo as CapRegistros,
} from "./EscenaRegistros";
import EscenaRio, { type Capitulo as CapRio } from "./EscenaRio";

vi.mock("gsap", () => ({
  gsap: {
    set: () => {},
    to: () => {},
    fromTo: () => {},
    killTweensOf: () => {},
  },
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

function cajaDe(t: SVGTextElement, y: number): Caja {
  const texto = t.textContent ?? "";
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
    for (const r of svg.querySelectorAll("rect")) {
      if (r.closest("[data-cinta]")) continue;
      const x = Number(r.getAttribute("x") ?? 0);
      const w = Number(r.getAttribute("width") ?? 0);
      expect(x).toBeGreaterThanOrEqual(-1);
      expect(x + w).toBeLessThanOrEqual(ancho! + 1);
    }
    const cajas: Caja[] = [];
    for (const t of svg.querySelectorAll("text")) {
      if (t.closest("[data-cinta]")) continue;
      const hijo = t.querySelector("tspan");
      const principal = cajaDe(
        t as SVGTextElement,
        Number(t.getAttribute("y")),
      );
      if (hijo) {
        const largo = Math.max(
          (t.firstChild?.textContent ?? "").length,
          (hijo.textContent ?? "").length,
        );
        principal.x1 = principal.x0 + largo * LETRA;
        principal.y1 += 15;
      }
      if (!principal.texto) continue;
      expect(principal.x0, principal.texto).toBeGreaterThanOrEqual(-1);
      expect(principal.x1, principal.texto).toBeLessThanOrEqual(ancho! + 1);
      expect(principal.y0, principal.texto).toBeGreaterThanOrEqual(-1);
      expect(principal.y1, principal.texto).toBeLessThanOrEqual(alto! + 3);
      cajas.push(principal);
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
  const input = host.querySelectorAll<HTMLInputElement>("form input")[k]!;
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

describe("la clase de streaming", () => {
  it.each<CapRio>(["exacto", "olvidar", "resumen"])(
    "recorre el río: %s",
    (c) => {
      montar(() => <EscenaRio capitulo={c} />);
      recorrer();
    },
  );

  it.each<CapCountMin>(["una-fila", "filas", "consultas", "iguales"])(
    "recorre Count-Min: %s",
    (c) => {
      montar(() => <EscenaCountMin capitulo={c} />);
      recorrer();
    },
  );

  it.each<CapRegistros>(["rango", "registros", "armonica", "estimar", "union"])(
    "recorre HyperLogLog: %s",
    (c) => {
      montar(() => <EscenaRegistros capitulo={c} />);
      recorrer();
    },
  );

  it.each<CapMedido>([
    "ancho",
    "filas",
    "receta",
    "raros",
    "precision",
    "pocos",
    "memoria",
  ])("recorre lo medido: %s", (c) => {
    montar(() => <EscenaErrorMedido capitulo={c} />);
    recorrer();
  });

  it.each<[string, CapRio]>([
    ["1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16", "exacto"],
    ["5, 5, 5", "exacto"],
    ["1, 2, 3, 4, 5, 6, 7, 1, 2, 3, 4, 5, 6, 7", "olvidar"],
    ["99, 98, 97, 96, 95, 94, 93, 92, 91, 90, 89, 88", "resumen"],
  ])("tu flujo en el río: %s", (texto, c) => {
    montar(() => <EscenaRio capitulo={c} />);
    enviar(texto);
    expect(alerta()).toBe("");
    recorrer();
  });

  it.each<[string, CapCountMin]>([
    [
      "10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10",
      "una-fila",
    ],
    ["10", "una-fila"],
    ["20, 30, 8, 19, 41, 52, 63", "filas"],
    ["10", "filas"],
    ["20, 30, 8, 19, 41; 20, 30, 8, 5", "consultas"],
    ["7; 7", "iguales"],
  ])("tus datos en Count-Min: %s", (texto, c) => {
    montar(() => <EscenaCountMin capitulo={c} />);
    enviar(texto);
    expect(alerta()).toBe("");
    recorrer();
  });

  it.each<[string, CapRegistros]>([
    ["mia", "rango"],
    ["ana, ana, ana", "rango"],
    ["pedro, maria, juan, lola, nico, leo, zoe, ivan, rosa, tito", "registros"],
    ["ana, ana", "registros"],
    ["0, 0, 16, 16, 1, 2", "armonica"],
    ["3, 3", "armonica"],
    ["ana", "estimar"],
    ["ana; ana", "union"],
    ["pedro, maria, juan; lola, nico, leo", "union"],
  ])("tus datos en HyperLogLog: %s en %s", (texto, c) => {
    montar(() => <EscenaRegistros capitulo={c} />);
    enviar(texto);
    expect(alerta()).toBe("");
    recorrer();
  });

  it("lo que no se puede leer se avisa", () => {
    montar(() => <EscenaRio capitulo="exacto" />);
    enviar("1, 200");
    expect(alerta()).toContain("entre 0 y 99");
    dispose();
    montar(() => <EscenaCountMin capitulo="consultas" />);
    enviar("10, 20");
    expect(alerta()).toContain("punto y coma");
    dispose();
    montar(() => <EscenaRegistros capitulo="rango" />);
    enviar("ana3");
    expect(alerta()).toContain("hasta 8 letras");
    dispose();
    montar(() => <EscenaRegistros capitulo="union" />);
    enviar("ana beto");
    expect(alerta()).toContain("punto y coma");
    dispose();
    montar(() => <EscenaErrorMedido capitulo="receta" />);
    enviar("2; 0,01");
    expect(alerta()).toContain("ε");
  });

  it("el error de la misma función se quita", () => {
    montar(() => <EscenaCountMin capitulo="iguales" />);
    const dato = () => host.querySelector("svg")!.getAttribute("aria-label")!;
    expect(dato()).toContain("1, 0, 0, 3, 0, 0, 4; 1, 0, 0, 3, 0, 0, 4");
    const caja = host.querySelector<HTMLInputElement>("[type=checkbox]")!;
    caja.checked = false;
    caja.dispatchEvent(new Event("change", { bubbles: true }));
    expect(dato()).toContain("1, 0, 4, 1, 0, 0, 2; 1, 0, 0, 4, 0, 2, 1");
  });

  it("una pregunta oculta lo que pregunta", () => {
    montar(() => <EscenaErrorMedido capitulo="ancho" />);
    tecla();
    tecla();
    expect(host.textContent).toContain("Exceso medio?");
  });
});

/** @jsxImportSource solid-js */
import { render } from "solid-js/web";
import type { JSX } from "solid-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import EscenaMonitores, {
  type Capitulo as CapMonitores,
} from "./EscenaMonitores";
import EscenaServidores, {
  type Capitulo as CapServidores,
} from "./EscenaServidores";
import EscenaTrampa from "./EscenaTrampa";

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

function legible() {
  for (const svg of host.querySelectorAll("svg[viewBox]")) {
    const [, , ancho, alto] = svg
      .getAttribute("viewBox")!
      .split(" ")
      .map(Number);
    const cajas: Caja[] = [];
    for (const t of svg.querySelectorAll("text")) {
      if (t.closest("g[transform]")) continue;
      const texto = t.textContent ?? "";
      if (!texto) continue;
      const w = texto.length * LETRA;
      const x = Number(t.getAttribute("x") ?? 0);
      const y = Number(t.getAttribute("y") ?? 0);
      const ancla = t.getAttribute("text-anchor");
      const x0 = ancla === "middle" ? x - w / 2 : ancla === "end" ? x - w : x;
      const caja = { x0, x1: x0 + w, y0: y - 12, y1: y + 2, texto };
      expect(caja.x0, texto).toBeGreaterThanOrEqual(-1);
      expect(caja.x1, texto).toBeLessThanOrEqual(ancho! + 1);
      expect(caja.y0, texto).toBeGreaterThanOrEqual(-1);
      expect(caja.y1, texto).toBeLessThanOrEqual(alto! + 3);
      cajas.push(caja);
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
const deslizar = (valor: number) => {
  const i = host.querySelector<HTMLInputElement>('input[type="range"]')!;
  i.value = String(valor);
  Object.defineProperty(i, "valueAsNumber", {
    value: valor,
    configurable: true,
  });
  i.dispatchEvent(new InputEvent("input", { bubbles: true }));
};
const tocar = (aria: string) =>
  host
    .querySelector(`[aria-label^="${aria}"]`)!
    .dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true }));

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

describe("la clase de aproximación", () => {
  it.each<CapMonitores>([
    "colocar",
    "todos",
    "cota",
    "doble",
    "prueba",
    "voraz",
  ])("recorre la red: %s", (c) => {
    montar(() => <EscenaMonitores capitulo={c} />);
    recorrer();
  });

  it.each<[string, CapMonitores]>([
    ["a-c, d-e, a-b, b-d, c-d, e-f, c-f", "doble"],
    ["c-a, c-b, c-d, c-e", "doble"],
    ["a-b, b-c, a-c", "prueba"],
    ["e-f, d-h, a-f, a-h, a-d, c-h, b-d, c-f, b-e", "voraz"],
    ["a-b, b-c, c-d, d-e, e-f, f-a", "todos"],
    ["a-b, c-d", "todos"],
    ["1-2, 2-3, 3-4", "prueba"],
  ])("tus datos: %s en %s", (texto, c) => {
    montar(() => <EscenaMonitores capitulo={c} />);
    enviar(texto);
    expect(alerta()).toBe("");
    recorrer();
  });

  it("rechaza un grafo roto o demasiado grande", () => {
    montar(() => <EscenaMonitores capitulo="doble" />);
    enviar("a");
    expect(alerta()).toContain("al menos una arista");
    enviar("a-a");
    expect(alerta()).toContain("consigo mismo");
    enviar("a-b, b-c, c-d, d-e, e-f, f-g, g-h, h-i");
    expect(alerta()).toContain("8 vértices");
  });

  it("los monitores se ponen a mano y el óptimo se revela", () => {
    montar(() => <EscenaMonitores capitulo="colocar" />);
    expect(relato()).toContain("Toca un router");
    tocar("Vértice a");
    expect(relato()).toContain("Faltan");
    tocar("Vértice d");
    tocar("Vértice f");
    expect(relato()).toContain("Cubres todos con 3");
    tecla();
    expect(relato()).toContain("Lo encontraste");
    legible();
  });

  it("dos enlaces que comparten vértice no suben la cota", () => {
    montar(() => <EscenaMonitores capitulo="cota" />);
    tocar("Arista de a a b");
    expect(relato()).toContain("al menos 1");
    tocar("Arista de a a c");
    expect(relato()).toContain("comparte vértice");
    tocar("Arista de c a d");
    tocar("Arista de e a f");
    expect(relato()).toContain("al menos 3");
    tecla();
    expect(relato()).toContain("El óptimo es 3");
  });

  it("la red mide 6 frente a 3, y otro orden mide 4", () => {
    montar(() => <EscenaMonitores capitulo="doble" />);
    recorrer();
    expect(relato()).toContain("= 2");
    enviar("a-c, d-e, a-b, b-d, c-d, e-f, c-f");
    recorrer();
    expect(relato()).toContain("4 / 3 = 1,33");
  });

  it("la voraz puede perder contra la de factor 2", () => {
    montar(() => <EscenaMonitores capitulo="voraz" />);
    enviar("e-f, d-h, a-f, a-h, a-d, c-h, b-d, c-f, b-e");
    recorrer();
    expect(relato()).toContain("La voraz usa 5 y el óptimo 4");
  });

  it.each([4, 5, 6, 7, 8, 9])("la trampa con k = %i", (k) => {
    montar(() => <EscenaTrampa capitulo="trampa" />);
    deslizar(k);
    recorrer();
    expect(relato()).toContain(k < 6 ? "aún no muerde" : "toda la derecha");
  });

  it("el techo se mide hasta el k que pidas", () => {
    montar(() => <EscenaTrampa capitulo="techo" />);
    recorrer();
    expect(relato()).toContain("sin techo");
    expect(host.textContent).toContain("4,04");
    enviar("12");
    expect(alerta()).toBe("");
    recorrer();
    expect(host.textContent).toContain("1,92");
    enviar("500");
    expect(alerta()).toContain("entre 6 y 256");
  });

  it.each<CapServidores>(["repartir", "cotas", "prueba"])(
    "recorre los servidores: %s",
    (c) => {
      montar(() => <EscenaServidores capitulo={c} />);
      recorrer();
    },
  );

  it.each<[string, number, CapServidores]>([
    ["1, 1, 1, 1, 1, 1, 3", 3, "repartir"],
    ["4, 1, 1, 1, 1, 1, 1", 3, "repartir"],
    ["5, 7, 3, 4, 6, 2, 8", 4, "repartir"],
    ["20, 1, 1, 1, 1, 1, 1, 1, 1, 1", 4, "cotas"],
    ["3, 3", 2, "cotas"],
    ["5, 7, 3, 4, 6, 2, 8", 2, "prueba"],
    ["2, 9", 4, "prueba"],
  ])("tus tareas: %s con %i en %s", (texto, m, c) => {
    montar(() => <EscenaServidores capitulo={c} />);
    deslizar(m);
    enviar(texto);
    expect(alerta()).toBe("");
    recorrer();
  });

  it("la lista del texto da 6 frente a 4 y cabe en la garantía", () => {
    montar(() => <EscenaServidores capitulo="repartir" />);
    recorrer();
    expect(relato()).toContain("6 / 4 = 1,5");
    expect(relato()).toContain("1,67");
  });

  it("rechaza tareas que no son enteros positivos", () => {
    montar(() => <EscenaServidores capitulo="repartir" />);
    enviar("0, 3");
    expect(alerta()).toContain("entre 1 y 20");
    enviar("uno, dos");
    expect(alerta()).toContain("no es un número");
  });
});

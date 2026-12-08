/** @jsxImportSource solid-js */
import { render } from "solid-js/web";
import type { JSX } from "solid-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import EscenaAdversario, {
  type Capitulo as CapAdversario,
} from "./EscenaAdversario";
import EscenaCorridas, { type Capitulo as CapCorridas } from "./EscenaCorridas";
import EscenaFreivalds, {
  type Capitulo as CapFreivalds,
} from "./EscenaFreivalds";
import EscenaVegas, { type Capitulo as CapVegas } from "./EscenaVegas";

vi.mock("gsap", () => {
  const llevar = (el: SVGElement, a: { x: number; y: number }) =>
    el.setAttribute("transform", `translate(${a.x} ${a.y})`);
  return {
    gsap: { set: llevar, to: llevar, fromTo: () => {}, killTweensOf: () => {} },
  };
});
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
      const x = Number(r.getAttribute("x") ?? 0);
      const w = Number(r.getAttribute("width") ?? 0);
      if (r.closest("g[transform]")) continue;
      expect(x).toBeGreaterThanOrEqual(-1);
      expect(x + w).toBeLessThanOrEqual(ancho! + 1);
    }
    const cajas: Caja[] = [];
    for (const t of svg.querySelectorAll("text")) {
      if (t.closest("g[transform]") || !t.hasAttribute("y")) continue;
      const c = cajaDe(t as SVGTextElement, Number(t.getAttribute("y")));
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

function piezasDentro() {
  for (const svg of host.querySelectorAll("svg[viewBox]")) {
    const [, , ancho, alto] = svg
      .getAttribute("viewBox")!
      .split(" ")
      .map(Number);
    for (const g of svg.querySelectorAll("g[transform]")) {
      const m = /translate\((-?[\d.]+) (-?[\d.]+)\)/.exec(
        g.getAttribute("transform") ?? "",
      );
      if (!m) continue;
      expect(Number(m[1])).toBeGreaterThanOrEqual(0);
      expect(Number(m[1])).toBeLessThanOrEqual(ancho!);
      expect(Number(m[2])).toBeLessThanOrEqual(alto!);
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
  const inputs = host.querySelectorAll<HTMLInputElement>("form input");
  const input = inputs[k]!;
  input.value = valor;
  input.dispatchEvent(new InputEvent("input", { bubbles: true }));
  input
    .closest("form")!
    .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
};
const alerta = () => host.querySelector('[role="alert"]')?.textContent ?? "";
const boton = (texto: string) =>
  [...host.querySelectorAll("button")].find((b) =>
    b.textContent?.startsWith(texto),
  )!;
const tocar = (aria: string) =>
  host
    .querySelector(`[aria-label^="${aria}"]`)!
    .dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true }));
const mover = (nombre: string, valor: number) => {
  const label = [...host.querySelectorAll("label")].find((l) =>
    l.textContent?.startsWith(nombre),
  )!;
  const i = label.querySelector("input")!;
  i.value = String(valor);
  Object.defineProperty(i, "valueAsNumber", {
    value: valor,
    configurable: true,
  });
  i.dispatchEvent(new InputEvent("input", { bubbles: true }));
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

describe("la clase de algoritmos aleatorizados", () => {
  it.each<CapAdversario>([
    "primero",
    "reglas",
    "azar",
    "buena",
    "cota",
    "semilla",
  ])("recorre la escalera: %s", (c) => {
    montar(() => <EscenaAdversario capitulo={c} />);
    recorrer();
  });

  it.each<CapVegas>(["vuelta", "iguales", "semillas"])(
    "recorre los montones: %s",
    (c) => {
      montar(() => <EscenaVegas capitulo={c} />);
      recorrer();
      piezasDentro();
    },
  );

  it.each<CapCorridas>([
    "moneda",
    "entradas",
    "costo",
    "cola",
    "duelo",
    "rondas",
    "mezcla",
  ])("recorre las corridas: %s", (c) => {
    montar(() => <EscenaCorridas capitulo={c} />);
    recorrer();
  });

  it.each<CapFreivalds>(["ronda", "vectores", "domino", "fijo", "costo"])(
    "recorre las matrices: %s",
    (c) => {
      montar(() => <EscenaFreivalds capitulo={c} />);
      recorrer();
    },
  );

  it("tu array entra en la escalera, y k tiene que caber", () => {
    montar(() => <EscenaAdversario capitulo="primero" />);
    enviar("-9 40 3 3 12 7 0 88 2 5 61 1; 12");
    expect(alerta()).toBe("");
    recorrer();
    expect(relato()).toContain("88");
    enviar("3 1 2; 9");
    expect(alerta()).toContain("entre 1 y 3");
  });

  it("cada regla tiene su entrada mala", () => {
    montar(() => <EscenaAdversario capitulo="reglas" />);
    boton("Mediana de tres").click();
    recorrer();
    expect(relato()).toContain("cuadrático");
    boton("El último").click();
    enviar("16");
    recorrer();
    expect(relato()).toContain("120 comparaciones");
    enviar("40");
    expect(alerta()).toContain("entre 2 y 16");
  });

  it("otra semilla le quita la entrada al adversario", () => {
    montar(() => <EscenaAdversario capitulo="semilla" />);
    recorrer();
    expect(relato()).toContain("120 comparaciones");
    boton("Que el programa").click();
    recorrer();
    expect(relato()).toContain("contra 120");
  });

  it("los montones aceptan tus datos con la pieza que sea", () => {
    montar(() => <EscenaVegas capitulo="vuelta" />);
    enviar("12 3 7 1 9 4 11 2 8 6 10 5; 6; 20");
    expect(alerta()).toBe("");
    recorrer();
    piezasDentro();
    expect(relato()).toContain("la respuesta es 6");
    enviar("1 2; 3");
    expect(alerta()).toContain("entre 1 y 2");
    enviar("9 8; 1; semilla");
    expect(alerta()).toContain("no es un número");
  });

  it("sin el montón de iguales, los repetidos cuestan una vuelta cada uno", () => {
    montar(() => <EscenaVegas capitulo="iguales" />);
    recorrer();
    expect(relato()).toContain("1 vuelta");
    boton("Quitar").click();
    recorrer();
    expect(relato()).toContain("6 vueltas");
  });

  it("la cola se lee con el control", () => {
    montar(() => <EscenaCorridas capitulo="cola" />);
    mover("c, veces", 3);
    expect(relato()).toContain("Markov solo garantiza ≤ 33,3 %");
    legible();
  });

  it("las rondas se leen con el control, y una C correcta no se escapa", () => {
    montar(() => <EscenaCorridas capitulo="rondas" />);
    mover("k, rondas", 10);
    expect(relato()).toContain("1 entre 1024");
    boton("C correcta").click();
    expect(relato()).toContain("C es correcta");
    legible();
  });

  it("los datos propios de las corridas se validan", () => {
    montar(() => <EscenaCorridas capitulo="costo" />);
    enviar("200, 100, 4");
    expect(alerta()).toBe("");
    recorrer();
    enviar("5000, 100, 4");
    expect(alerta()).toContain("10 a 2000");
    dispose();
    montar(() => <EscenaCorridas capitulo="duelo" />);
    enviar("6, 2");
    expect(alerta()).toBe("");
    recorrer();
    enviar("20, 2");
    expect(alerta()).toContain("1 a 9");
    dispose();
    montar(() => <EscenaCorridas capitulo="moneda" />);
    enviar("una");
    expect(alerta()).toContain("no es un número");
  });

  it("tocar C cambia lo que detectan los vectores", () => {
    montar(() => <EscenaFreivalds capitulo="vectores" />);
    recorrer();
    expect(relato()).toContain("2 de 4");
    boton("Dejar C correcta").click();
    recorrer();
    expect(relato()).toContain("ningún vector");
    tocar("Cambiar la celda fila 0, columna 0");
    recorrer();
    expect(relato()).toContain("2 de 4");
  });

  it("las matrices propias se validan", () => {
    montar(() => <EscenaFreivalds capitulo="ronda" />);
    enviar("2 0; 1 3 | 4 1; 2 2", 1);
    expect(alerta()).toBe("");
    recorrer();
    enviar("1 2 3; 4 5 6; 7 8 9 | 1 0 0; 0 1 0; 0 0 1", 1);
    expect(alerta()).toContain("2 × 2");
    enviar("1 2; 3", 1);
    expect(alerta()).toContain("dos matrices");
  });

  it("la pareja de vectores siempre delata una C mala", () => {
    montar(() => <EscenaFreivalds capitulo="domino" />);
    recorrer();
    expect(relato()).toContain("al menos un vector");
    boton("Dejar C correcta").click();
    expect(relato()).toContain("C es correcta");
    tocar("Cambiar C en la fila 2, columna 2");
    recorrer();
    expect(relato()).toContain("al menos un vector");
    enviar("1 2; 3 4 | 5 6; 7 8");
    recorrer();
    legible();
  });
});

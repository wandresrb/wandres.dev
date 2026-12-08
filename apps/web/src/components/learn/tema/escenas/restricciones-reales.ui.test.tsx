/** @jsxImportSource solid-js */
import { render } from "solid-js/web";
import type { JSX } from "solid-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import EscenaHibrido, { type Capitulo as CapHibrido } from "./EscenaHibrido";
import EscenaVecinos, { type Capitulo as CapVecinos } from "./EscenaVecinos";
import EscenaHorizonte, {
  type Capitulo as CapHorizonte,
} from "./EscenaHorizonte";
import EscenaPercentil, {
  type Capitulo as CapPercentil,
} from "./EscenaPercentil";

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
      if (r.closest("[data-cinta]")) continue;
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

describe("la clase de costos de verdad", () => {
  it.each<CapHibrido>(["carrera", "tamano", "corte"])(
    "recorre el corte: %s",
    (c) => {
      montar(() => <EscenaHibrido capitulo={c} />);
      recorrer();
    },
  );

  it("la carrera corre con tu array y rechaza lo que no es un array", () => {
    montar(() => <EscenaHibrido capitulo="carrera" />);
    enviar("12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1");
    expect(alerta()).toBe("");
    recorrer();
    expect(relato()).toContain("Inserción");
    enviar("uno, dos");
    expect(alerta()).toContain("no es un número");
  });

  it("el tamaño del array no pasa del límite", () => {
    montar(() => <EscenaHibrido capitulo="corte" />);
    enviar("99999");
    expect(alerta()).toContain("entre 100 y 2000");
    enviar("200");
    expect(alerta()).toBe("");
    recorrer();
  });

  it.each<CapVecinos>(["recorrido", "medida"])(
    "recorre la memoria: %s",
    (c) => {
      montar(() => <EscenaVecinos capitulo={c} />);
      recorrer();
    },
  );

  it("buscas tu clave y la caché tibia cambia la medida", () => {
    montar(() => <EscenaVecinos capitulo="recorrido" />);
    enviar("21");
    expect(alerta()).toContain("entre 1 y 20");
    enviar("20");
    recorrer();
    expect(relato()).toContain("Array: 20 comparaciones y 3 líneas");
    dispose();
    host.querySelector("[data-lateral]")!.innerHTML = "";
    montar(() => <EscenaVecinos capitulo="medida" />);
    boton("Caché tibia").click();
    recorrer();
    enviar("0");
    recorrer();
  });

  it.each<CapHorizonte>([
    "suma",
    "cruce",
    "amortiza",
    "supuestos",
    "rango",
    "resumen",
    "decision",
  ])("recorre el modelo: %s", (c) => {
    montar(() => <EscenaHorizonte capitulo={c} />);
    recorrer();
  });

  it("el cruce acepta tus opciones, también las que no se cruzan", () => {
    montar(() => <EscenaHorizonte capitulo="cruce" />);
    enviar("1, 2, 3");
    expect(alerta()).toContain("al menos 6");
    enviar("1000, 500, 5, 2000, 1000, 10");
    expect(alerta()).toBe("");
    recorrer();
    expect(relato()).toContain("gana siempre");
    enviar("2000, 300, 5, 26000, 200, 3");
    recorrer();
    expect(relato()).toContain("Por debajo");
  });

  it("el rango exige estar en orden", () => {
    montar(() => <EscenaHorizonte capitulo="rango" />);
    enviar("700, 400, 200, 2");
    expect(alerta()).toContain("Ordena");
    enviar("800, 1500, 3000, 1");
    recorrer();
  });

  it("la pregunta de la factura decide el resumen", () => {
    montar(() => <EscenaHorizonte capitulo="resumen" />);
    recorrer();
    boton("Se factura con él").click();
    expect(host.textContent).toContain("Gana el exacto");
    boton("Nadie factura con él").click();
    expect(host.textContent).toContain("Gana el resumen");
    enviar("365, 2");
    recorrer();
  });

  it("la página cambia con tus datos", () => {
    montar(() => <EscenaHorizonte capitulo="decision" />);
    enviar("1000, 36");
    recorrer();
    expect(host.textContent).toContain("Dijkstra cuando bajemos de 500");
  });

  it.each<CapPercentil>(["cola", "paginas", "fallos"])(
    "recorre la cola: %s",
    (c) => {
      montar(() => <EscenaPercentil capitulo={c} />);
      recorrer();
    },
  );

  it("las páginas siguen tus peticiones", () => {
    montar(() => <EscenaPercentil capitulo="paginas" />);
    enviar("500");
    expect(alerta()).toContain("entre 1 y 100");
    enviar("60");
    recorrer();
    expect(relato()).toContain("60");
  });

  it("cada fallo se provoca con su propio dato", () => {
    montar(() => <EscenaPercentil capitulo="fallos" />);
    recorrer();
    expect(relato()).toContain("Funciona hasta que alguien la ataca");
    boton("Caché LRU").click();
    enviar("200");
    recorrer();
    expect(relato()).toContain("recorrido secuencial");
    boton("Proceso nocturno").click();
    enviar("0");
    expect(alerta()).toContain("entre 1 y 10");
    enviar("6");
    recorrer();
    expect(relato()).toContain("deja de caber");
  });
});

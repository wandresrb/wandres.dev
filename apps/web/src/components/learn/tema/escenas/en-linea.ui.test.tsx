/** @jsxImportSource solid-js */
import { render } from "solid-js/web";
import type { JSX } from "solid-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import EscenaCargas, { type Capitulo as CapCargas } from "./EscenaCargas";
import EscenaDesalojo, { type Capitulo as CapDesalojo } from "./EscenaDesalojo";
import EscenaEsquis, { type Capitulo as CapEsquis } from "./EscenaEsquis";
import EscenaFasesEnLinea, {
  type Capitulo as CapFases,
} from "./EscenaFasesEnLinea";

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
const jugadas = () => [
  ...host.querySelectorAll<HTMLButtonElement>(
    '.escena [role="group"]:not(svg) button',
  ),
];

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
    for (const r of svg.querySelectorAll("rect")) {
      const x = Number(r.getAttribute("x") ?? 0);
      const w = Number(r.getAttribute("width") ?? 0);
      expect(x).toBeGreaterThanOrEqual(-1);
      expect(x + w).toBeLessThanOrEqual(ancho! + 1);
    }
    const cajas: Caja[] = [];
    for (const t of svg.querySelectorAll("text")) {
      if (t.closest("g[transform]")) continue;
      const texto = t.textContent ?? "";
      if (!texto) continue;
      const w = texto.length * LETRA;
      const x = Number(t.getAttribute("x") ?? 0);
      const y = Number(t.getAttribute("y"));
      const ancla = t.getAttribute("text-anchor");
      const x0 = ancla === "middle" ? x - w / 2 : ancla === "end" ? x - w : x;
      const c = { x0, x1: x0 + w, y0: y - 12, y1: y + 2, texto };
      expect(c.x0, texto).toBeGreaterThanOrEqual(-1);
      expect(c.x1, texto).toBeLessThanOrEqual(ancho! + 1);
      expect(c.y0, texto).toBeGreaterThanOrEqual(-1);
      expect(c.y1, texto).toBeLessThanOrEqual(alto! + 3);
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
    const juego = jugadas()[0];
    if (juego) {
      juego.click();
      continue;
    }
    const antes = relato();
    tecla();
    if (relato() === antes && !opciones().length && !jugadas().length) return;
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
  [...host.querySelectorAll("button")].find((b) =>
    b.textContent?.startsWith(texto),
  )!;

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

describe("la clase de decidir sin conocer el futuro", () => {
  it.each<CapEsquis>(["jugar", "regla", "peor", "mismos"])(
    "recorre la escalera: %s",
    (c) => {
      montar(() => <EscenaEsquis capitulo={c} />);
      recorrer();
    },
  );

  it.each<CapDesalojo>([
    "jugar",
    "lru",
    "fifo",
    "belady",
    "intercambio",
    "adversario",
  ])("recorre la caché: %s", (c) => {
    montar(() => <EscenaDesalojo capitulo={c} />);
    recorrer();
  });

  it.each<CapFases>(["cortar", "lru", "opt"])("recorre las fases: %s", (c) => {
    montar(() => <EscenaFasesEnLinea capitulo={c} />);
    recorrer();
  });

  it.each<CapCargas>(["circulo", "localidad", "traza", "azar"])(
    "recorre las medidas: %s",
    (c) => {
      montar(() => <EscenaCargas capitulo={c} />);
      recorrer();
    },
  );

  it.each<[string, CapEsquis]>([
    ["42", "jugar"],
    ["25", "regla"],
    ["3, 10", "peor"],
    ["45, 20", "peor"],
    ["2, 2", "peor"],
    ["20", "mismos"],
    ["2", "mismos"],
  ])("tus datos: %s en %s", (texto, c) => {
    montar(() => <EscenaEsquis capitulo={c} />);
    enviar(texto);
    expect(alerta()).toBe("");
    recorrer();
  });

  it.each<[string, CapDesalojo]>([
    ["2; A B A C B A", "jugar"],
    ["5; A B C D E F G H I J K L M N", "lru"],
    ["1; A B A B", "lru"],
    ["2; A B C A B C A B C A B C A B", "fifo"],
    ["4; A B C D E A B C D E", "belady"],
    ["2; A B C A B C", "intercambio"],
    ["2", "adversario"],
    ["4", "adversario"],
  ])("tus datos: %s en %s", (texto, c) => {
    montar(() => <EscenaDesalojo capitulo={c} />);
    enviar(texto);
    expect(alerta()).toBe("");
    recorrer();
  });

  it.each<[string, CapFases]>([
    ["2; A A B A C C B D", "cortar"],
    ["2; A B C D E F G H I J K L", "lru"],
    ["2; A B C D E F G H I J K L", "opt"],
    ["4; A B C D E A B C D E A B", "opt"],
  ])("tus datos: %s en %s", (texto, c) => {
    montar(() => <EscenaFasesEnLinea capitulo={c} />);
    enviar(texto);
    expect(alerta()).toBe("");
    recorrer();
  });

  it("rechaza lo que no se puede ejecutar", () => {
    montar(() => <EscenaEsquis capitulo="peor" />);
    enviar("30, 5");
    expect(alerta()).toContain("elige t de 1 a 15");
    dispose();
    host.querySelector("[data-escena]")!.replaceChildren();
    montar(() => <EscenaDesalojo capitulo="lru" />);
    enviar("A B C");
    expect(alerta()).toContain("punto y coma");
    dispose();
    host.querySelector("[data-escena]")!.replaceChildren();
    montar(() => <EscenaDesalojo capitulo="intercambio" />);
    enviar("3; A B A B");
    expect(alerta()).toContain("dos opciones");
    dispose();
    host.querySelector("[data-escena]")!.replaceChildren();
    montar(() => <EscenaFasesEnLinea capitulo="opt" />);
    enviar("3; A B A B");
    expect(alerta()).toContain("dos fases");
  });

  it("la temporada solo revela al que sabía cuando se acaba", () => {
    montar(() => <EscenaEsquis capitulo="jugar" />);
    expect(host.textContent).not.toContain("Quien sabía");
    boton("Comprar").click();
    expect(relato()).toContain("Duró");
    expect(host.textContent).toContain("Quien sabía");
  });

  it("tocar una página la saca, igual que su botón", () => {
    montar(() => <EscenaDesalojo capitulo="jugar" />);
    for (let i = 0; i < 5; i += 1) tecla();
    expect(jugadas().map((b) => b.textContent)).toEqual([
      "Sacar A",
      "Sacar B",
      "Sacar C",
    ]);
    host
      .querySelector('[aria-label="Sacar C"]')!
      .dispatchEvent(
        new MouseEvent("click", { bubbles: true, composed: true }),
      );
    expect(relato()).toContain("Salió C");
  });

  it("LRU contra el adversario cae en el círculo de la lección", () => {
    montar(() => <EscenaDesalojo capitulo="adversario" />);
    boton("Que elija LRU").click();
    recorrer();
    expect(host.textContent).toContain("LRU · 12 fallos");
    expect(relato()).toContain("ninguna regla determinista");
  });
});

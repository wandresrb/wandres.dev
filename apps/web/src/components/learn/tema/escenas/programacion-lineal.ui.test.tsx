/** @jsxImportSource solid-js */
import { render } from "solid-js/web";
import type { JSX } from "solid-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import EscenaAsignacion, {
  type Capitulo as CapAsignacion,
} from "./EscenaAsignacion";
import EscenaPesos, { type Capitulo as CapPesos } from "./EscenaPesos";
import EscenaRegion, { type Capitulo as CapRegion } from "./EscenaRegion";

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
      const x = Number(r.getAttribute("x") ?? 0);
      const w = Number(r.getAttribute("width") ?? 0);
      expect(x).toBeGreaterThanOrEqual(-1);
      expect(x + w).toBeLessThanOrEqual(ancho! + 1);
    }
    const cajas: Caja[] = [];
    for (const t of svg.querySelectorAll("text")) {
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

describe("la clase de programación lineal", () => {
  it.each<CapRegion>([
    "plan",
    "recortar",
    "deslizar",
    "esquinas",
    "simplex",
    "entrante",
    "enteros",
  ])("recorre el plano: %s", (c) => {
    montar(() => <EscenaRegion capitulo={c} />);
    recorrer();
  });

  it.each<CapPesos>(["suma", "pesos", "dual", "hueco", "sombra"])(
    "recorre los pesos: %s",
    (c) => {
      montar(() => <EscenaPesos capitulo={c} />);
      recorrer();
    },
  );

  it.each<CapAsignacion>(["asignar", "comprobar", "todas"])(
    "recorre la tabla: %s",
    (c) => {
      montar(() => <EscenaAsignacion capitulo={c} />);
      recorrer();
    },
  );

  it.each<[string, CapRegion]>([
    ["x ≤ 4; y ≤ 3; x + y ≤ 6", "recortar"],
    ["x − y ≤ 2; y ≥ 1", "recortar"],
    ["x + y ≤ 2; x + y ≥ 5", "recortar"],
    ["3x + 6y; 6x + 4y ≤ 24; x + 2y ≤ 6", "deslizar"],
    ["x + y; x − y ≤ 2", "deslizar"],
    ["3x + 2y; x ≤ 4; y ≤ 3; x + y ≤ 6", "esquinas"],
    ["x + y; x + y ≤ 4; x + y ≤ 6", "esquinas"],
    ["x + y; x − y ≤ 2", "esquinas"],
    ["2x + 5y; x ≤ 4; y ≤ 3; x + y ≤ 6; x + 2y ≤ 8", "simplex"],
    ["x + y; x + y ≤ 4; x ≥ 1", "simplex"],
    ["x + y; x + y ≤ 2; x + y ≥ 5", "simplex"],
    ["x + 5y; x + 10y ≤ 20; x ≤ 2", "enteros"],
    ["7x + 3y; 3x + 5y ≤ 19; 4x + y ≤ 11", "enteros"],
    ["x + y; x − y ≤ 2", "enteros"],
  ])("tus datos: %s en %s", (texto, c) => {
    montar(() => <EscenaRegion capitulo={c} />);
    enviar(texto);
    expect(alerta()).toBe("");
    recorrer();
  });

  it.each<[string, CapPesos]>([
    ["3x + 2y; x + y ≤ 4; x + 3y ≤ 6", "dual"],
    ["4x + 3y; 2x + y ≤ 10; x + 3y ≤ 15", "dual"],
    ["x + y; x − y ≤ 2; x ≤ 5", "dual"],
    ["3x + 2y; x + y ≤ 4; x + 3y ≤ 6", "hueco"],
    ["x + y; x − y ≤ 2; x ≤ 5", "hueco"],
  ])("tus datos: %s en %s", (texto, c) => {
    montar(() => <EscenaPesos capitulo={c} />);
    enviar(texto);
    expect(alerta()).toBe("");
    recorrer();
  });

  it("rechaza lo que no es lineal, y el dual pide dos restricciones", () => {
    montar(() => <EscenaRegion capitulo="recortar" />);
    enviar("x · y ≤ 3");
    expect(alerta()).toContain("no es lineal");
    dispose();
    montar(() => <EscenaPesos capitulo="dual" />);
    enviar("x + y; x ≤ 1");
    expect(alerta()).toContain("dos restricciones");
  });

  it("un plan de los controles se mide de verdad", () => {
    montar(() => <EscenaRegion capitulo="plan" />);
    mover("x, mesas", 6);
    expect(relato()).toContain("No se puede");
    mover("x, mesas", 3);
    mover("y, sillas", 1.5);
    expect(relato()).toContain("ganan 21");
    expect(host.textContent).toContain("21");
    legible();
  });

  it("la recta se desliza con el control y se pega al último contacto", () => {
    montar(() => <EscenaRegion capitulo="deslizar" />);
    mover("Ganancia", 21.1);
    expect(host.textContent).toContain("Un punto");
    mover("Ganancia", 25);
    expect(relato()).toContain("ya no toca");
    legible();
  });

  it("el recorrido arranca en la esquina que toques", () => {
    montar(() => <EscenaRegion capitulo="simplex" />);
    tocar("Empezar en (0, 3)");
    expect(relato()).toContain("Empieza en (0, 3)");
    recorrer();
    expect(relato()).toContain("Se detiene en (3, 1,5)");
  });

  it("rellenar el entrante cambia el final", () => {
    montar(() => <EscenaRegion capitulo="entrante" />);
    recorrer();
    expect(relato()).toContain("cruza el entrante");
    [...host.querySelectorAll("button")]
      .find((b) => b.textContent === "Rellenar el entrante")!
      .click();
    recorrer();
    expect(relato()).toContain("Se detiene en (2, 5)");
  });

  it("los pesos rotos se dicen, y los buenos también", () => {
    montar(() => <EscenaPesos capitulo="pesos" />);
    mover("u, tablas", 0.75);
    mover("v, horas", 0.5);
    expect(relato()).toContain("nada lo supera");
    expect(host.textContent).toContain("Exacta");
    mover("v, horas", -0.5);
    expect(relato()).toContain("negativo");
    expect(host.textContent).toContain("≥");
    legible();
  });

  it("los precios sombra se miden moviendo los límites", () => {
    montar(() => <EscenaPesos capitulo="sombra" />);
    expect(host.textContent).toContain("+0,75");
    mover("Horas", 12);
    expect(relato()).toContain("gana 24");
    expect(host.textContent).toContain("+0");
    legible();
  });

  it("tocar dos esquinas mide el hueco entre ellas", () => {
    montar(() => <EscenaPesos capitulo="hueco" />);
    for (const o of opciones()) {
      if (opciones().length) o.click();
    }
    tocar("Plan (4, 0)");
    tocar("Pesos (0,75, 0,5)");
    expect(relato()).toContain("hueco de 1");
    legible();
  });

  it("el certificado se comprueba con tus datos y tu asignación", () => {
    montar(() => <EscenaAsignacion capitulo="comprobar" />);
    recorrer();
    expect(relato()).toContain("ninguna es mejor");
    enviar("2 0 0; 2 0 2");
    recorrer();
    expect(relato()).toContain("no vale");
    enviar("1 0 0; 2 0 2");
    tocar("Dar al trabajador 0 la tarea 0");
    recorrer();
    expect(relato()).toContain("no se demuestra nada");
    enviar("1 0");
    expect(alerta()).toContain("tres u");
  });

  it("la tabla acepta tus costos", () => {
    montar(() => <EscenaAsignacion capitulo="asignar" />);
    enviar("1 9 9; 9 1 9; 9 9 1");
    recorrer();
    expect(relato()).toContain("da 3");
    enviar("1 2");
    expect(alerta()).toContain("tres filas");
  });
});

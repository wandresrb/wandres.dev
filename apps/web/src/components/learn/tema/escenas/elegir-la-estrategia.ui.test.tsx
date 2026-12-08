/** @jsxImportSource solid-js */
import { render } from "solid-js/web";
import type { JSX } from "solid-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import EscenaBanco, { type Capitulo as CapBanco } from "./EscenaBanco";
import EscenaCopias, { type Capitulo as CapCopias } from "./EscenaCopias";
import EscenaDiagnosticoEstrategia, {
  type Capitulo as CapDiagnostico,
} from "./EscenaDiagnosticoEstrategia";
import EscenaHistoria, { type Capitulo as CapHistoria } from "./EscenaHistoria";

vi.mock("gsap", () => ({
  gsap: { set: () => {}, to: () => {}, killTweensOf: () => {} },
}));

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
const clic = (texto: string) =>
  [...host.querySelectorAll("button")]
    .find((b) => b.textContent === texto)!
    .click();
const opciones = () =>
  [...lateral().querySelectorAll("button")].filter(
    (b) =>
      !["Ocultar", "Agregar"].includes(b.textContent ?? "") &&
      b.closest("[aria-live]"),
  );

function dentroDelLienzo() {
  for (const svg of host.querySelectorAll("svg[viewBox]")) {
    const ancho = Number(svg.getAttribute("viewBox")!.split(" ")[2]);
    for (const r of svg.querySelectorAll("rect")) {
      const x = Number(r.getAttribute("x") ?? 0);
      const w = Number(r.getAttribute("width") ?? 0);
      expect(x).toBeGreaterThanOrEqual(-1);
      expect(x + w).toBeLessThanOrEqual(ancho + 1);
    }
  }
}

function recorrer() {
  for (let vueltas = 0; vueltas < 600; vueltas += 1) {
    const antes = relato();
    for (const o of opciones()) {
      if (!opciones().length) break;
      o.click();
    }
    dentroDelLienzo();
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

beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(343);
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

describe("la clase de elegir la estrategia", () => {
  it.each<CapBanco>(["regla", "tabla", "oraculo", "presupuesto"])(
    "recorre el banco: %s",
    (c) => {
      montar(() => <EscenaBanco capitulo={c} />);
      recorrer();
    },
  );

  it.each<CapDiagnostico>(["monedas", "resto", "parecidos", "tuyo"])(
    "baja por las preguntas: %s",
    (c) => {
      montar(() => <EscenaDiagnosticoEstrategia capitulo={c} />);
      recorrer();
    },
  );

  it.each<CapHistoria>(["contar", "listar", "historia"])(
    "recorre la cuadrícula: %s",
    (c) => {
      montar(() => <EscenaHistoria capitulo={c} />);
      recorrer();
    },
  );

  it.each<CapCopias>(["inversiones", "escalera", "barra"])(
    "recorre los trozos: %s",
    (c) => {
      montar(() => <EscenaCopias capitulo={c} />);
      recorrer();
    },
  );

  it("cada estrategia corre y deja su marca en el tablero", () => {
    montar(() => <EscenaBanco capitulo="banco" />);
    clic("Voraz: la que termina antes");
    recorrer();
    expect(host.textContent).toContain("gana 10 de 12");
    clic("Programación dinámica: una tabla");
    recorrer();
    expect(host.textContent).toContain("gana 12 de 12");
    expect(host.textContent).toContain("gana 10 de 12");
    clic("Vuelta atrás: todas las ramas");
    recorrer();
    enviar("1-4");
    expect(alerta()).toContain("Escribe al menos 2");
    enviar("1-4:1, 3-5:1, 0-6:1");
    expect(alerta()).toBe("");
    expect(host.textContent).not.toContain("gana 12 de 12");
    clic("Divide y vencerás: partir en dos");
    recorrer();
    expect(host.textContent).toContain("de 1");
  });

  it("la apuesta se contrasta con las pruebas", () => {
    montar(() => <EscenaDiagnosticoEstrategia capitulo="tuyo" />);
    clic("Colorear un mapa");
    host
      .querySelector<SVGGElement>('[aria-label="Apostar por Voraz"]')!
      .dispatchEvent(
        new MouseEvent("click", { bubbles: true, composed: true }),
      );
    recorrer();
    expect(relato()).toContain(
      "Apostaste por Voraz, y las pruebas llevan a Vuelta atrás.",
    );
  });

  it("guardar corta el árbol de la escalera", () => {
    montar(() => <EscenaCopias capitulo="escalera" />);
    clic("Guardar los resultados");
    recorrer();
    expect(relato()).toContain("9 llamadas");
    enviar("9");
    expect(alerta()).toContain("de 2 a 5");
  });

  it("rechaza los datos que no caben", () => {
    montar(() => <EscenaHistoria capitulo="contar" />);
    enviar("40");
    expect(alerta()).toContain("de 1 a 19");
    enviar("19");
    expect(alerta()).toBe("");
    recorrer();
    expect(relato().replaceAll(/\s/g, " ")).toContain("35 345 263 800");
  });
});

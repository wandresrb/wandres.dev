/** @jsxImportSource solid-js */
import { render } from "solid-js/web";
import type { JSX } from "solid-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import EscenaBordes, { type Capitulo as CapBordes } from "./EscenaBordes";
import EscenaDeslizar, { type Capitulo as CapDeslizar } from "./EscenaDeslizar";
import EscenaPreparar, { type Capitulo as CapPreparar } from "./EscenaPreparar";
import EscenaSufijos, { type Capitulo as CapSufijos } from "./EscenaSufijos";

vi.mock("gsap", () => {
  const colocar = (el: Element, v: { x: number; y: number }) =>
    el.setAttribute("transform", `translate(${v.x} ${v.y})`);
  return {
    gsap: {
      set: colocar,
      to: colocar,
      fromTo: () => {},
      killTweensOf: () => {},
    },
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

function desplazado(el: Element) {
  let dx = 0;
  let dy = 0;
  for (let g = el.parentElement; g; g = g.parentElement) {
    const m = g.getAttribute("transform")?.match(/translate\((.+) (.+)\)/);
    if (m) {
      dx += Number(m[1]);
      dy += Number(m[2]);
    }
  }
  return { dx, dy };
}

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
      const { dx, dy } = desplazado(r);
      const x = Number(r.getAttribute("x") ?? 0) + dx;
      const w = Number(r.getAttribute("width") ?? 0);
      const y = Number(r.getAttribute("y") ?? 0) + dy;
      expect(x).toBeGreaterThanOrEqual(-1);
      expect(x + w).toBeLessThanOrEqual(ancho! + 1);
      expect(y + Number(r.getAttribute("height") ?? 0)).toBeLessThanOrEqual(
        alto! + 1,
      );
    }
    const cajas: Caja[] = [];
    for (const t of svg.querySelectorAll("text")) {
      const texto = t.textContent ?? "";
      if (!texto) continue;
      const { dx, dy } = desplazado(t);
      const w = texto.length * LETRA;
      const x = Number(t.getAttribute("x") ?? 0) + dx;
      const y = Number(t.getAttribute("y") ?? 0) + dy;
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

describe("la clase de cadenas", () => {
  it.each<CapDeslizar>(["obvio", "peor", "kmp", "error", "potencial", "flujo"])(
    "recorre el patrón que se desliza: %s",
    (c) => {
      montar(() => <EscenaDeslizar capitulo={c} />);
      recorrer();
    },
  );

  it.each<CapDeslizar>(["obvio", "kmp", "potencial"])(
    "aguanta el texto y el patrón más largos: %s",
    (c) => {
      montar(() => <EscenaDeslizar capitulo={c} />);
      enviar(`${"ab".repeat(10)}, abababab`);
      expect(alerta()).toBe("");
      recorrer();
    },
  );

  it("rechaza lo que no se puede buscar, y sigue funcionando", () => {
    montar(() => <EscenaDeslizar capitulo="kmp" />);
    enviar("abc");
    expect(alerta()).toContain("coma");
    enviar("ab, abc");
    expect(alerta()).toContain("no cabe");
    enviar("abcabc, abc");
    expect(alerta()).toBe("");
    recorrer();
  });

  it("el error de reiniciar pierde la aparición, y el correcto la encuentra", () => {
    montar(() => <EscenaDeslizar capitulo="error" />);
    enviar("aaab, aab");
    recorrer();
    expect(relato()).toContain("Encontró 0 de 1");
    [...host.querySelectorAll("button")]
      .find((b) => b.textContent === "Correcto")!
      .click();
    recorrer();
    expect(relato()).not.toContain("Encontró");
    expect(host.querySelector(".escena")!.textContent).toContain(
      "Aparece en: 1.",
    );
  });

  it.each<CapBordes>(["encaje", "bordes", "tabla", "calcular", "cadena"])(
    "recorre los bordes: %s",
    (c) => {
      montar(() => <EscenaBordes capitulo={c} />);
      recorrer();
    },
  );

  it.each<CapBordes>(["encaje", "bordes", "tabla", "calcular", "cadena"])(
    "aguanta el patrón más largo: %s",
    (c) => {
      montar(() => <EscenaBordes capitulo={c} />);
      enviar("abacabab");
      expect(alerta()).toBe("");
      recorrer();
    },
  );

  it("rechaza una palabra inválida", () => {
    montar(() => <EscenaBordes capitulo="bordes" />);
    enviar("a b");
    expect(alerta()).not.toBe("");
    enviar("abcdefghi");
    expect(alerta()).toContain("hasta 8");
  });

  it.each<CapSufijos>(["ordenar", "contar", "doblado"])(
    "recorre los sufijos: %s",
    (c) => {
      montar(() => <EscenaSufijos capitulo={c} />);
      recorrer();
    },
  );

  it.each<[CapSufijos, string]>([
    ["ordenar", "abracadabrax, abra"],
    ["contar", "mississippii, issi"],
    ["contar", "banana, nab"],
    ["doblado", "aaaaaaaaaaaa"],
    ["doblado", "mississippii"],
  ])("aguanta el texto más largo: %s con %s", (c, datos) => {
    montar(() => <EscenaSufijos capitulo={c} />);
    enviar(datos);
    expect(alerta()).toBe("");
    recorrer();
  });

  it.each<CapPreparar>(["peor", "construir", "elegir"])(
    "recorre lo medido: %s",
    (c) => {
      montar(() => <EscenaPreparar capitulo={c} />);
      recorrer();
    },
  );

  it("mide con las cifras de quien estudia, y rechaza las imposibles", () => {
    montar(() => <EscenaPreparar capitulo="elegir" />);
    enviar("20");
    expect(alerta()).not.toBe("");
    enviar("500, 20");
    expect(alerta()).toContain("1000");
    enviar("1000, 20");
    expect(alerta()).toBe("");
    recorrer();
  });
});

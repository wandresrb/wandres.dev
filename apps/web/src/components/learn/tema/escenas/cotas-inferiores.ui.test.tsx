/** @jsxImportSource solid-js */
import { render } from "solid-js/web";
import type { JSX } from "solid-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import EscenaAdivina, { type Capitulo as CapAdivina } from "./EscenaAdivina";
import EscenaHojas, { type Capitulo as CapHojas } from "./EscenaHojas";
import EscenaPesadas from "./EscenaPesadas";
import EscenaUnidades, { type Capitulo as CapUnidades } from "./EscenaUnidades";

vi.mock("gsap", () => {
  const poner = (el: Element, v: { x: number; y: number }) =>
    el.setAttribute("transform", `translate(${v.x} ${v.y})`);
  return {
    gsap: { set: poner, to: poner, fromTo: () => {}, killTweensOf: () => {} },
  };
});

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

function desplazar(el: Element) {
  let [dx, dy] = [0, 0];
  for (
    let p = el.parentElement;
    p && p.tagName !== "svg";
    p = p.parentElement
  ) {
    const m = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(
      p.getAttribute("transform") ?? "",
    );
    if (m) {
      dx += Number(m[1]);
      dy += Number(m[2]);
    }
  }
  return [dx, dy] as const;
}

function legible() {
  for (const svg of host.querySelectorAll("svg[viewBox]")) {
    const [, , ancho, alto] = svg
      .getAttribute("viewBox")!
      .split(" ")
      .map(Number);
    for (const r of svg.querySelectorAll("rect")) {
      const [dx] = desplazar(r);
      const x = dx + Number(r.getAttribute("x") ?? 0);
      const w = Number(r.getAttribute("width") ?? 0);
      expect(x).toBeGreaterThanOrEqual(-1);
      expect(x + w).toBeLessThanOrEqual(ancho! + 1);
    }
    const cajas: Caja[] = [];
    for (const t of svg.querySelectorAll("text")) {
      const texto = t.textContent ?? "";
      if (!texto) continue;
      const [dx, dy] = desplazar(t);
      const w = texto.length * LETRA;
      const x = dx + Number(t.getAttribute("x") ?? 0);
      const y = dy + Number(t.getAttribute("y") ?? 0);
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
const tocar = (aria: string) =>
  host
    .querySelector(`[aria-label^="${aria}"]`)!
    .dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true }));
const boton = (texto: string) =>
  [...host.querySelectorAll("button")].find((b) =>
    b.textContent?.startsWith(texto),
  )!;
const dato = (nombre: string) =>
  [...host.querySelectorAll(".escena-estacion")]
    .find((d) => d.textContent?.startsWith(nombre))
    ?.textContent?.slice(nombre.length);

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

describe("la clase de cotas inferiores", () => {
  it.each<CapHojas>([
    "brecha",
    "consulta",
    "hojas",
    "buscar",
    "ordenar",
    "modelo",
  ])("recorre las hojas: %s", (c) => {
    montar(() => <EscenaHojas capitulo={c} />);
    recorrer();
  });

  it.each<[string, CapHojas]>([
    ["8", "brecha"],
    ["2000", "brecha"],
    ["24, 2", "hojas"],
    ["27, 3", "hojas"],
    ["27, 2", "hojas"],
    ["2, 2", "hojas"],
    ["26", "buscar"],
    ["1", "buscar"],
    ["12", "ordenar"],
    ["2", "ordenar"],
    ["2", "modelo"],
  ])("tus datos: %s en %s", (texto, c) => {
    montar(() => <EscenaHojas capitulo={c} />);
    enviar(texto);
    expect(alerta()).toBe("");
    recorrer();
  });

  it("rechaza lo que no cabe", () => {
    montar(() => <EscenaHojas capitulo="hojas" />);
    enviar("5, 4");
    expect(alerta()).toContain("k debe ser");
    dispose();
    montar(() => <EscenaHojas capitulo="modelo" />);
    enviar("9");
    expect(alerta()).toContain("entre 2 y 7");
  });

  it("cada hoja del árbol es una historia", () => {
    montar(() => <EscenaHojas capitulo="consulta" />);
    tocar("Esconder el número 3");
    recorrer();
    expect(dato("Historia")).toBe("no, no");
    expect(dato("Consultas pagadas")).toBe("2");
    legible();
  });

  it.each<CapAdivina>(["ejemplo", "estrategias", "antes"])(
    "recorre al adversario: %s",
    (c) => {
      montar(() => <EscenaAdivina capitulo={c} />);
      recorrer();
    },
  );

  it("el adversario te gana si respondes antes de tiempo", () => {
    montar(() => <EscenaAdivina capitulo="antes" />);
    recorrer();
    expect(relato()).toContain("era 11");
  });

  it("tus preguntas valen, y las imposibles se rechazan", () => {
    montar(() => <EscenaAdivina capitulo="ejemplo" />);
    enviar("7, 3, 1, 0");
    expect(alerta()).toBe("");
    recorrer();
    expect(relato()).toContain("Queda solo el 0");
    enviar("99");
    expect(alerta()).toContain("entre 0 y 15");
  });

  it("cambiar de estrategia cambia lo que cuesta", () => {
    montar(() => <EscenaAdivina capitulo="estrategias" />);
    recorrer();
    expect(relato()).toContain("5 preguntas");
    boton("Por la mitad").click();
    recorrer();
    expect(relato()).toContain("4 preguntas");
    boton("De uno en uno").click();
    recorrer();
    expect(relato()).toContain("15 preguntas");
  });

  it("se juega contra el adversario y obliga a las preguntas", () => {
    montar(() => <EscenaAdivina capitulo="jugar" />);
    expect(relato()).toContain("16 candidatos");
    legible();
    for (const m of [7, 3, 1, 0])
      tocar(`Preguntar si x es menor o igual que ${m}`);
    expect(relato()).toContain("Solo queda el 0");
    expect(dato("Preguntas")).toBe("4");
    legible();
  });

  it("responder ya con varios vivos pierde", () => {
    montar(() => <EscenaAdivina capitulo="jugar" />);
    tocar("Preguntar si x es menor o igual que 7");
    boton("Responder ya").click();
    expect(relato()).toContain("Era 7");
    legible();
    boton("Otra partida").click();
    expect(dato("Vivos")).toBe("16");
    enviar("40");
    expect(alerta()).toContain("entre 2 y 32");
    enviar("32");
    expect(dato("Vivos")).toBe("32");
    legible();
  });

  it("los bits: hay que leerlos todos", () => {
    montar(() => <EscenaAdivina capitulo="bits" />);
    legible();
    tocar("Leer la posición 0");
    boton("No hay ninguno").click();
    expect(relato()).toContain("había un 1");
    legible();
    boton("Otra partida").click();
    for (let k = 0; k < 8; k += 1) tocar(`Leer la posición ${k}`);
    expect(dato("Lecturas")).toBe("8");
    boton("No hay ninguno").click();
    expect(relato()).toContain("única forma");
  });

  it.each(["jugar", "receta"] as const)("recorre las pesadas: %s", (c) => {
    montar(() => <EscenaPesadas capitulo={c} />);
    if (c === "receta") recorrer();
    legible();
  });

  it("la receta acepta tu moneda y rechaza la que no existe", () => {
    montar(() => <EscenaPesadas capitulo="receta" />);
    enviar("27, 14");
    expect(alerta()).toBe("");
    recorrer();
    expect(relato()).toContain("Es la moneda 14");
    enviar("9, 12");
    expect(alerta()).toContain("entre 1 y 9");
  });

  it("la balanza obliga a dos pesadas con 9 monedas", () => {
    montar(() => <EscenaPesadas capitulo="jugar" />);
    const poner = (k: number, veces: number) => {
      for (let i = 0; i < veces; i += 1) tocar(`Moneda ${k},`);
    };
    for (const k of [1, 2, 3]) poner(k, 1);
    for (const k of [4, 5, 6]) poner(k, 2);
    legible();
    boton("Pesar").click();
    expect(relato()).toContain("Quedan 3 sospechosas");
    poner(7, 1);
    expect(boton("Pesar").disabled).toBe(true);
    poner(8, 2);
    boton("Pesar").click();
    expect(relato()).toContain("Es la moneda 9, con 2 pesadas");
    legible();
  });

  it.each<CapUnidades>(["torneo", "parejas", "cuenta"])("recorre: %s", (c) => {
    montar(() => <EscenaUnidades capitulo={c} />);
    recorrer();
  });

  it.each<[string, CapUnidades]>([
    ["4, 9, 2, 6, 1", "parejas"],
    ["1, 2, 3, 4, 5, 6, 7, 8, 9, 10", "torneo"],
    ["10, 20, 30, 40, 50, 60, 70, 80, 90, 11, 21, 31", "parejas"],
    ["2", "cuenta"],
    ["7", "cuenta"],
    ["12", "cuenta"],
  ])("tus datos: %s en %s", (texto, c) => {
    montar(() => <EscenaUnidades capitulo={c} />);
    enviar(texto);
    expect(alerta()).toBe("");
    recorrer();
  });

  it("un valor que nunca perdió impide declarar el mayor", () => {
    montar(() => <EscenaUnidades capitulo="perdedores" />);
    legible();
    tocar("Comparar A");
    tocar("Comparar B");
    expect(relato()).toContain("pierde por primera vez");
    boton("Declarar el mayor").click();
    expect(relato()).toContain("nunca perdió");
    for (const k of "CDEFGH") {
      tocar("Comparar A");
      tocar(`Comparar ${k}`);
    }
    expect(dato("Sin perder")).toBe("1");
    expect(dato("Comparaciones")).toBe("7");
    expect(relato()).toContain("A = 8");
    legible();
  });

  it("los estados bajan y las unidades se agotan en la cota", () => {
    montar(() => <EscenaUnidades capitulo="estados" />);
    expect(dato("Faltan")).toBe("10 unidades");
    const comparar = (a: string, b: string) => {
      tocar(`Comparar ${a}`);
      tocar(`Comparar ${b}`);
    };
    comparar("A", "B");
    expect(dato("Faltan")).toBe("8 unidades");
    comparar("C", "D");
    comparar("E", "F");
    comparar("A", "C");
    comparar("A", "E");
    comparar("B", "D");
    comparar("D", "F");
    expect(dato("Faltan")).toBe("0 unidades");
    expect(relato()).toContain("La cota es 7");
    legible();
  });

  it("rechaza lo que no cabe en las partidas", () => {
    montar(() => <EscenaUnidades capitulo="estados" />);
    enviar("9");
    expect(alerta()).toContain("entre 2 y 6");
    dispose();
    montar(() => <EscenaUnidades capitulo="parejas" />);
    enviar("3, 3, 1");
    expect(alerta()).toContain("distintos");
  });
});

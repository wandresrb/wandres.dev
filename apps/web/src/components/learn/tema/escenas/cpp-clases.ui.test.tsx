/** @jsxImportSource solid-js */
import { render } from "solid-js/web";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { JSX } from "solid-js";
import { controlDe } from "@lib/study/clase-control";
import EscenaBuffer from "./EscenaBuffer";
import EscenaCategoria from "./EscenaCategoria";
import EscenaComparar from "./EscenaComparar";
import EscenaCrecer from "./EscenaCrecer";
import EscenaDuenos from "./EscenaDuenos";
import EscenaElision from "./EscenaElision";
import EscenaEspeciales from "./EscenaEspeciales";
import EscenaInvariante from "./EscenaInvariante";
import EscenaTemporal from "./EscenaTemporal";
import EscenaVista from "./EscenaVista";

vi.mock("gsap", () => {
  const nada = () => {};
  return { gsap: { set: nada, to: nada, from: nada } };
});

const limpiar: (() => void)[] = [];
afterEach(() => limpiar.splice(0).forEach((f) => f()));

function montar(escena: () => JSX.Element) {
  const paso = document.createElement("section");
  paso.dataset.paso = "p";
  const cuerpo = document.createElement("div");
  const lateral = document.createElement("div");
  lateral.dataset.lateral = "";
  paso.append(cuerpo, lateral);
  document.body.append(paso);
  const quitar = render(escena, cuerpo);
  limpiar.push(() => {
    quitar();
    paso.remove();
  });
  return { paso, cuerpo, lateral };
}

function recorrer(lateral: HTMLElement) {
  const control = controlDe("p")!;
  let preguntas = 0;
  for (let vueltas = 0; vueltas < 300; vueltas++) {
    if (control.estado().bloqueada) {
      preguntas += 1;
      expect(control.siguiente()).toBe(false);
      for (const b of lateral.querySelectorAll<HTMLButtonElement>(
        ".cpp-opcion",
      ))
        if (control.estado().bloqueada) b.click();
      expect(control.estado().bloqueada).toBe(false);
    } else if (!control.siguiente()) return preguntas;
  }
  throw new Error("La escena no termina");
}

const boton = (raiz: HTMLElement, t: string) =>
  [...raiz.querySelectorAll("button")].find((b) => b.textContent?.includes(t))!;

function caminar(nombre: string, capitulos: readonly (() => JSX.Element)[]) {
  describe(nombre, () => {
    capitulos.forEach((escena, k) =>
      it(`walks chapter ${k}`, () => {
        const { lateral } = montar(escena);
        expect(lateral.textContent).toContain("Pseudocódigo");
        expect(recorrer(lateral)).toBeGreaterThan(0);
        while (controlDe("p")!.anterior());
      }),
    );
  });
}

caminar(
  "EscenaInvariante",
  (
    [
      "abierto",
      "privado",
      "constructor",
      "cero",
      "lista",
      "explicit",
      "const",
      "suma",
      "intervalo",
      "referencia",
      "a-mano",
      "defecto",
      "crear",
    ] as const
  ).map((c) => () => <EscenaInvariante capitulo={c} />),
);

caminar(
  "EscenaComparar",
  (
    [
      "igualdad",
      "reescritura",
      "ordenes",
      "version",
      "fraccion",
      "coleccion",
      "coherencia",
    ] as const
  ).map((c) => () => <EscenaComparar capitulo={c} />),
);

caminar(
  "EscenaCategoria",
  (
    [
      "sitio",
      "clasifica",
      "nombre",
      "atar",
      "sobrecarga",
      "quitar",
      "push-back",
    ] as const
  ).map((c) => () => <EscenaCategoria capitulo={c} />),
);

caminar(
  "EscenaTemporal",
  (["punto-y-coma", "alargar", "funcion", "bucle", "mayor"] as const).map(
    (c) => () => <EscenaTemporal capitulo={c} />,
  ),
);

caminar(
  "EscenaElision",
  (["nombrado", "con-move", "condicional", "parametro"] as const).map(
    (c) => () => <EscenaElision capitulo={c} predecir />,
  ),
);

caminar(
  "EscenaBuffer",
  (
    [
      "robar",
      "dentro",
      "cinco",
      "copia-primero",
      "sin-nullptr",
      "const",
      "nombre",
      "origen",
      "asignar",
      "archivo",
    ] as const
  ).map((c) => () => <EscenaBuffer capitulo={c} />),
);

caminar(
  "EscenaCrecer",
  (["rapido", "lento", "falla"] as const).map((c) => () => (
    <EscenaCrecer capitulo={c} />
  )),
);

describe("EscenaEspeciales", () => {
  for (const c of ["destructor", "movimiento", "cero"] as const)
    it(`walks ${c}`, () => {
      const { lateral } = montar(() => <EscenaEspeciales capitulo={c} />);
      recorrer(lateral);
      while (controlDe("p")!.anterior());
    });
});

caminar(
  "EscenaDuenos",
  (
    [
      "unico",
      "entregar",
      "compartido",
      "grupos",
      "ciclo",
      "padre-hijo",
      "observar",
    ] as const
  ).map((c) => () => <EscenaDuenos capitulo={c} />),
);

caminar(
  "EscenaVista",
  (["cortar", "span", "temporal", "realoja", "terminador"] as const).map(
    (c) => () => <EscenaVista capitulo={c} />,
  ),
);

describe("los bancos", () => {
  it("counts owners in the free chapter", () => {
    const { cuerpo } = montar(() => <EscenaDuenos capitulo="libre" />);
    boton(cuerpo, "weak_ptr w").click();
    boton(cuerpo, "a.reset()").click();
    boton(cuerpo, "w.lock()").click();
    expect(cuerpo.textContent).toContain("Logrado");
  });

  it("leaves a view hanging", () => {
    const { cuerpo } = montar(() => <EscenaVista capitulo="libre" />);
    boton(cuerpo, "Crear la vista").click();
    boton(cuerpo, "Terminar s").click();
    boton(cuerpo, "Leer la vista").click();
    expect(cuerpo.querySelector('[role="status"]')).toBeTruthy();
    expect(cuerpo.textContent).toContain("Logrado");
  });

  it("runs the buffer bench", () => {
    const { cuerpo } = montar(() => <EscenaBuffer capitulo="libre" />);
    boton(cuerpo, "b = std::move(a)").click();
    boton(cuerpo, "a.front()").click();
    expect(cuerpo.textContent).toContain("[sequence.reqmts]");
  });

  it("grows a vector with and without noexcept", () => {
    const { cuerpo } = montar(() => <EscenaCrecer capitulo="libre" />);
    for (let k = 0; k < 5; k++) boton(cuerpo, "emplace_back").click();
    expect(cuerpo.textContent).toContain("Logrado");
  });

  it("declares a destructor and loses the move", () => {
    const { cuerpo } = montar(() => <EscenaEspeciales capitulo="libre" />);
    cuerpo.querySelector<HTMLInputElement>('input[type="checkbox"]')!.click();
    expect(cuerpo.textContent).toContain("no se genera");
  });

  it("calls with no overload left", () => {
    const { cuerpo } = montar(() => <EscenaCategoria capitulo="libre" />);
    const cajas = cuerpo.querySelectorAll<HTMLInputElement>(
      'input[type="checkbox"]',
    );
    cajas.forEach((c) => c.click());
    boton(cuerpo, "Llamar").click();
    expect(cuerpo.textContent).toContain("no matching function");
    expect(cuerpo.textContent).toContain("Logrado");
  });

  it("counts a returned value", () => {
    const { cuerpo } = montar(() => <EscenaElision capitulo="libre" />);
    const select = cuerpo.querySelector("select")!;
    select.value = "con-move";
    select.dispatchEvent(new Event("change", { bubbles: true }));
    boton(cuerpo, "Correr").click();
    expect(cuerpo.textContent).toContain("Logrado");
    expect(controlDe("p")!.estado().total).toBeGreaterThan(3);
  });

  it("lets the student break the fraction", () => {
    const { cuerpo } = montar(() => <EscenaInvariante capitulo="libre" />);
    boton(cuerpo, "Crear").click();
    expect(cuerpo.textContent).toContain("-3");
    boton(cuerpo, "f.d_ = 0").click();
    expect(cuerpo.textContent).toContain("is a private member");
    boton(cuerpo, "Abrir").click();
    boton(cuerpo, "f.d_ = 0").click();
    expect(cuerpo.querySelector("[data-rota]")).toBeTruthy();
  });

  it("compares two versions", () => {
    const { cuerpo } = montar(() => <EscenaComparar capitulo="libre" />);
    boton(cuerpo, "Comparar").click();
    expect(cuerpo.querySelector("form")).toBeTruthy();
    expect(cuerpo.querySelector("table")).toBeTruthy();
  });
});

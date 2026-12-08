/** @jsxImportSource @solidjs/web */
import { render, type JSX } from "@solidjs/web";
import { flush } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";

import { controlDe } from "@lib/study/clase-control";
import {
  CAPITULOS_ENLACE,
  type CapituloEnlace,
} from "@lib/study/escenas/cpp-enlace";
import {
  CAPITULOS_TORNASOL,
  type CapituloTornasol,
} from "@lib/study/escenas/cpp-tornasol";
import {
  CAPITULOS_HILOS,
  type CapituloHilos,
} from "@lib/study/escenas/cpp-hilos";
import EscenaAdaptador from "./EscenaAdaptador";
import EscenaAlgoritmo from "./EscenaAlgoritmo";
import EscenaAtomico from "./EscenaAtomico";
import EscenaBytes from "./EscenaBytes";
import EscenaAwaiter from "./EscenaAwaiter";
import EscenaCaja from "./EscenaCaja";
import EscenaCarrera from "./EscenaCarrera";
import EscenaCanales from "./EscenaCanales";
import EscenaCapacidades from "./EscenaCapacidades";
import EscenaCasos from "./EscenaCasos";
import EscenaCategorias from "./EscenaCategorias";
import EscenaConcepto from "./EscenaConcepto";
import EscenaDecidir from "./EscenaDecidir";
import EscenaDeducir from "./EscenaDeducir";
import EscenaCorrutina from "./EscenaCorrutina";
import EscenaContrato from "./EscenaContrato";
import EscenaCostoMedido from "./EscenaCostoMedido";
import EscenaCubre from "./EscenaCubre";
import EscenaDestruccion from "./EscenaDestruccion";
import EscenaDisposicion from "./EscenaDisposicion";
import EscenaDonde from "./EscenaDonde";
import EscenaDosFormas from "./EscenaDosFormas";
import EscenaElegir from "./EscenaElegir";
import EscenaEnlace from "./EscenaEnlace";
import EscenaEndurecido from "./EscenaEndurecido";
import EscenaEnSitio from "./EscenaEnSitio";
import EscenaEnvoltorios from "./EscenaEnvoltorios";
import EscenaEvaluador from "./EscenaEvaluador";
import EscenaExpansion from "./EscenaExpansion";
import EscenaFlatMap from "./EscenaFlatMap";
import EscenaFrontera from "./EscenaFrontera";
import EscenaGarantia from "./EscenaGarantia";
import EscenaGenerar from "./EscenaGenerar";
import EscenaGrafo from "./EscenaGrafo";
import EscenaHilos from "./EscenaHilos";
import EscenaHive from "./EscenaHive";
import EscenaInicializacion from "./EscenaInicializacion";
import EscenaInstancias from "./EscenaInstancias";
import EscenaInvalidar from "./EscenaInvalidar";
import EscenaLambda from "./EscenaLambda";
import EscenaLanzar from "./EscenaLanzar";
import EscenaLinea from "./EscenaLinea";
import EscenaNorma from "./EscenaNorma";
import EscenaNucleos from "./EscenaNucleos";
import EscenaNuevo26 from "./EscenaNuevo26";
import EscenaOrdenModulos from "./EscenaOrdenModulos";
import EscenaOptimizador from "./EscenaOptimizador";
import EscenaPaquete from "./EscenaPaquete";
import EscenaPegar from "./EscenaPegar";
import EscenaPiezas from "./EscenaPiezas";
import EscenaMdspan from "./EscenaMdspan";
import EscenaMedidas from "./EscenaMedidas";
import EscenaRedes from "./EscenaRedes";
import EscenaPrecio from "./EscenaPrecio";
import EscenaPlanificador from "./EscenaPlanificador";
import EscenaReenvio from "./EscenaReenvio";
import EscenaReflejo from "./EscenaReflejo";
import EscenaResumen from "./EscenaResumen";
import EscenaRetirar from "./EscenaRetirar";
import EscenaRevisar from "./EscenaRevisar";
import EscenaRieles from "./EscenaRieles";
import EscenaSalidas from "./EscenaSalidas";
import EscenaSimd from "./EscenaSimd";
import EscenaSobrecarga from "./EscenaSobrecarga";
import EscenaSombra from "./EscenaSombra";
import EscenaSostiene from "./EscenaSostiene";
import EscenaSpsc from "./EscenaSpsc";
import EscenaTablaMano from "./EscenaTablaMano";
import EscenaTodos from "./EscenaTodos";
import EscenaTornasol from "./EscenaTornasol";
import EscenaTuberia from "./EscenaTuberia";
import EscenaVida from "./EscenaVida";
import EscenaVtable from "./EscenaVtable";

vi.mock("gsap", () => {
  const nada = () => {};
  return { gsap: { set: nada, to: nada, from: nada } };
});

vi.mock("./grafica-cpp", () => ({
  crearGraficaCpp: () => ({
    pintar: () => {},
    retintar: () => {},
    medir: () => {},
    cerrar: () => {},
  }),
  crearGraficaBarras: () => ({
    pintar: () => {},
    retintar: () => {},
    medir: () => {},
    cerrar: () => {},
  }),
}));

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
  for (let vueltas = 0; vueltas < 200; vueltas++) {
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

describe("EscenaVida", () => {
  for (const capitulo of [
    "roto",
    "intervalos",
    "pareja",
    "duraciones",
    "alcance",
    "mitades",
    "reconstruir",
    "implicita",
    "referencia",
    "colgante",
    "mudanza",
  ] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral, cuerpo } = montar(() => (
        <EscenaVida capitulo={capitulo} />
      ));
      expect(lateral.textContent).toContain("Pseudocódigo");
      expect(recorrer(lateral)).toBeGreaterThan(0);
      expect(
        cuerpo.querySelector("svg")?.getAttribute("aria-label"),
      ).toBeTruthy();
      while (controlDe("p")!.anterior());
    });

  it("lets the student break the cycle and tells which rule", () => {
    const { cuerpo } = montar(() => <EscenaVida capitulo="libre" />);
    const boton = (t: string) =>
      [...cuerpo.querySelectorAll("button")].find((b) => b.textContent === t)!;
    boton("Reservar").click();
    boton("Usar p").click();
    expect(cuerpo.querySelector('[role="status"]')?.textContent).toContain(
      "[basic.life]",
    );
    expect(cuerpo.textContent).toContain("Pendiente");
  });
});

describe("EscenaInicializacion", () => {
  for (const capitulo of [
    "sin-valor",
    "formas",
    "estrechar",
    "trampas",
    "auto",
    "agregados",
  ] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral, cuerpo } = montar(() => (
        <EscenaInicializacion capitulo={capitulo} />
      ));
      expect(recorrer(lateral)).toBeGreaterThan(0);
      expect(cuerpo.querySelectorAll(".cpp-tarjeta").length).toBeGreaterThan(2);
    });

  it("declares what the student picks and marks the challenge", () => {
    const { cuerpo } = montar(() => <EscenaInicializacion capitulo="libre" />);
    const forma = cuerpo.querySelectorAll("select")[1]!;
    forma.value = "{3.5};";
    forma.dispatchEvent(new Event("change"));
    cuerpo
      .querySelector("form")!
      .dispatchEvent(new Event("submit", { cancelable: true }));
    expect(cuerpo.textContent).toContain("No compila");
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaSalidas", () => {
  for (const capitulo of [
    "excepcion",
    "salidas",
    "desenrollar",
    "alcance",
    "elementos",
    "copia",
  ] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaSalidas capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("runs the function the student writes", () => {
    const { cuerpo, lateral } = montar(() => (
      <EscenaSalidas capitulo="libre" />
    ));
    const boton = (t: string) =>
      [...cuerpo.querySelectorAll("button")].find((b) => b.textContent === t)!;
    boton("+ Objeto").click();
    boton("+ throw").click();
    expect(lateral.textContent).toContain("throw 1;");
    boton("Ejecutar").click();
    recorrer(lateral);
    expect(cuerpo.textContent).toContain("catch");
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaInstancias", () => {
  for (const capitulo of [
    "llamadas",
    "deduccion",
    "perezosa",
    "contadores",
    "fases",
    "enlace",
    "valores",
    "especializar",
  ] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral, cuerpo } = montar(() => (
        <EscenaInstancias capitulo={capitulo} />
      ));
      expect(recorrer(lateral)).toBeGreaterThan(0);
      expect(
        cuerpo.querySelector("svg")?.getAttribute("aria-label"),
      ).toBeTruthy();
    });

  it("generates what the student calls and marks the challenge", () => {
    const { cuerpo } = montar(() => <EscenaInstancias capitulo="libre" />);
    const llamar = [...cuerpo.querySelectorAll("button")].find(
      (b) => b.textContent === "Llamar",
    )!;
    llamar.click();
    expect(cuerpo.querySelector('[role="status"]')?.textContent).toContain(
      "conflicting types",
    );
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaReenvio", () => {
  for (const capitulo of [
    "ingenuas",
    "colapso",
    "senales",
    "forward",
    "dos-veces",
  ] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaReenvio capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("runs the function the student picks", () => {
    const { cuerpo, lateral } = montar(() => (
      <EscenaReenvio capitulo="libre" />
    ));
    const [forma] = cuerpo.querySelectorAll("select");
    forma!.value = "bien";
    forma!.dispatchEvent(new Event("change"));
    recorrer(lateral);
    expect(cuerpo.textContent).toContain("mueve");
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaPrecio", () => {
  it("walks the measured cost of a table", () => {
    const { lateral } = montar(() => <EscenaPrecio capitulo="compilar" />);
    expect(recorrer(lateral)).toBeGreaterThan(0);
  });

  it("walks the measured cost of a copy", () => {
    const { cuerpo, lateral } = montar(() => <EscenaPrecio capitulo="copia" />);
    expect(recorrer(lateral)).toBeGreaterThan(0);
    expect(
      cuerpo.querySelector("[data-medidas]")?.getAttribute("aria-label"),
    ).toContain("30.09 ns");
  });
});

describe("EscenaConcepto", () => {
  for (const capitulo of [
    "ordenable",
    "medible",
    "contenedor",
    "raro",
    "cuerpo",
  ] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaConcepto capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("judges the type the student picks and marks the challenge", () => {
    const { cuerpo } = montar(() => <EscenaConcepto capitulo="libre" />);
    const [concepto] = cuerpo.querySelectorAll("select");
    concepto!.value = "SoloCompila";
    concepto!.dispatchEvent(new Event("change"));
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaSobrecarga", () => {
  for (const capitulo of [
    "f",
    "piezas",
    "describe",
    "persona",
    "sfinae",
  ] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => (
        <EscenaSobrecarga capitulo={capitulo} />
      ));
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("resolves the call the student picks", () => {
    const { cuerpo, lateral } = montar(() => (
      <EscenaSobrecarga capitulo="libre" />
    ));
    const [conjunto] = cuerpo.querySelectorAll("select");
    conjunto!.value = "h repitiendo la pieza";
    conjunto!.dispatchEvent(new Event("change"));
    recorrer(lateral);
    expect(cuerpo.querySelector('[role="status"]')?.textContent).toContain(
      "ambiguous",
    );
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaEvaluador", () => {
  for (const capitulo of [
    "evaluador",
    "tabla",
    "frontera",
    "palabras",
    "ub",
    "memoria",
    "if",
    "consteval",
  ] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaEvaluador capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("judges the declaration the student writes", () => {
    const { cuerpo, lateral } = montar(() => (
      <EscenaEvaluador capitulo="libre" />
    ));
    const declarar = [...cuerpo.querySelectorAll("button")].find(
      (b) => b.textContent === "Declarar",
    )!;
    declarar.click();
    expect(lateral.textContent).toContain("constinit int n = 0; ++n;");
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaPaquete", () => {
  for (const capitulo of [
    "expandir",
    "plegar",
    "vacio",
    "imprime",
    "reenviar",
    "deducir",
  ] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaPaquete capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("runs the expression the student picks", () => {
    const { cuerpo, lateral } = montar(() => (
      <EscenaPaquete capitulo="libre" />
    ));
    const [expresion, tam] = cuerpo.querySelectorAll("select");
    expresion!.value = "suma-sola";
    expresion!.dispatchEvent(new Event("change"));
    tam!.value = "0";
    tam!.dispatchEvent(new Event("change"));
    recorrer(lateral);
    expect(cuerpo.querySelector('[role="status"]')?.textContent).toContain(
      "empty expansion",
    );
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaDisposicion", () => {
  for (const capitulo of [
    "vector",
    "crecer",
    "lista",
    "deque",
    "mapa",
    "hash",
    "invalida",
  ] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral, cuerpo } = montar(() => (
        <EscenaDisposicion capitulo={capitulo} />
      ));
      expect(recorrer(lateral)).toBeGreaterThan(0);
      expect(
        cuerpo.querySelector("svg")?.getAttribute("aria-label"),
      ).toBeTruthy();
    });
});

describe("EscenaCostoMedido", () => {
  for (const capitulo of ["recorrer", "buscar"] as const)
    it(`walks ${capitulo} and keeps the numbers in a table`, () => {
      const { lateral, cuerpo } = montar(() => (
        <EscenaCostoMedido capitulo={capitulo} />
      ));
      expect(recorrer(lateral)).toBeGreaterThan(0);
      expect(cuerpo.querySelectorAll("tbody tr").length).toBe(4);
    });
});

describe("EscenaElegir", () => {
  for (const capitulo of ["corchetes", "elegir"] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaElegir capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("crosses out by the profile the student picks", () => {
    const { cuerpo, lateral } = montar(() => <EscenaElegir capitulo="libre" />);
    const [, orden] = cuerpo.querySelectorAll("select");
    orden!.value = "si";
    orden!.dispatchEvent(new Event("change"));
    recorrer(lateral);
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaInvalidar", () => {
  for (const capitulo of ["reglas", "borrar", "erase-if"] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaInvalidar capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("tells what the student's operation leaves valid", () => {
    const { cuerpo } = montar(() => <EscenaInvalidar capitulo="libre" />);
    const [contenedor] = cuerpo.querySelectorAll("select");
    contenedor!.value = "deque";
    contenedor!.dispatchEvent(new Event("change"));
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaDestruccion", () => {
  for (const capitulo of [
    "miembros",
    "invertida",
    "constructor",
    "par",
    "camino-c",
    "camino-cpp",
  ] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => (
        <EscenaDestruccion capitulo={capitulo} />
      ));
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("reruns the class when the student makes a part fail", () => {
    const { cuerpo, lateral } = montar(() => (
      <EscenaDestruccion capitulo="libre" />
    ));
    const [, falla] = cuerpo.querySelectorAll("select");
    falla!.value = "sesion";
    falla!.dispatchEvent(new Event("change"));
    recorrer(lateral);
    expect(cuerpo.textContent).toContain("falla sesion");
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

const elegir = (s: HTMLSelectElement, v: string) => {
  s.value = v;
  s.dispatchEvent(new Event("change"));
};
const pulsar = (raiz: HTMLElement, t: string) =>
  [...raiz.querySelectorAll("button")]
    .find((b) => b.textContent === t)!
    .click();

describe("EscenaAlgoritmo", () => {
  for (const capitulo of [
    "fronteras",
    "borrar",
    "indice",
    "rango",
    "buscar",
    "cotas",
    "pagar",
    "quitar",
    "unico",
    "destino",
    "acumular",
    "estricto",
    "estable",
    "qsort",
  ] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaAlgoritmo capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("draws a measured cost on the chart and says its numbers", () => {
    const { cuerpo, lateral } = montar(() => (
      <EscenaAlgoritmo capitulo="qsort" />
    ));
    recorrer(lateral);
    expect(cuerpo.querySelector(".progreso-pista")).toBeNull();
    const grafica = cuerpo.querySelector('[role="img"][data-medidas]');
    expect(grafica?.getAttribute("aria-label")).toContain("qsort: 376 ms");
    expect(grafica?.getAttribute("aria-label")).toContain("std::sort: 79 ms");
  });

  it("runs what the student picks and marks the challenge", () => {
    const { cuerpo, lateral } = montar(() => (
      <EscenaAlgoritmo capitulo="libre" />
    ));
    pulsar(cuerpo, "Correr");
    recorrer(lateral);
    expect(lateral.textContent).toContain("buscar");
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaCapacidades", () => {
  for (const capitulo of [
    "escalera",
    "sort-lista",
    "cota-lista",
    "elegir",
  ] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => (
        <EscenaCapacidades capitulo={capitulo} />
      ));
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("compiles what the student picks", () => {
    const { cuerpo } = montar(() => <EscenaCapacidades capitulo="libre" />);
    pulsar(cuerpo, "Compilar");
    expect(cuerpo.querySelector('[role="status"]')?.textContent).toContain(
      "invalid operands",
    );
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaLambda", () => {
  for (const capitulo of [
    "que-captura",
    "clase",
    "tamano",
    "captura",
    "mutable",
    "contador",
    "mover",
    "colgante",
    "this",
  ] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaLambda capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("runs the lambda the student picks", () => {
    const { cuerpo, lateral } = montar(() => <EscenaLambda capitulo="libre" />);
    const [captura] = cuerpo.querySelectorAll("select");
    elegir(captura!, "referencia");
    pulsar(cuerpo, "Correr");
    recorrer(lateral);
    expect(cuerpo.querySelector('[role="status"]')?.textContent).toContain(
      "Colgante",
    );
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaTuberia", () => {
  for (const capitulo of ["perezosa", "orden", "take", "infinito"] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaTuberia capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("runs the pipeline the student builds", () => {
    const { cuerpo, lateral } = montar(() => (
      <EscenaTuberia capitulo="libre" />
    ));
    pulsar(cuerpo, "Correr");
    recorrer(lateral);
    expect(cuerpo.textContent).toContain("sale 20");
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaAdaptador", () => {
  for (const capitulo of ["centinela", "proyeccion"] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaAdaptador capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("tries the adaptor the student picks and says what was not run", () => {
    const { cuerpo, lateral } = montar(() => (
      <EscenaAdaptador capitulo="catalogo" />
    ));
    elegir(cuerpo.querySelector("select")!, "chunk");
    pulsar(cuerpo, "Probar");
    expect(lateral.textContent).toContain("no de correrlo");
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaSostiene", () => {
  for (const capitulo of [
    "materializar",
    "dangling",
    "filtro-const",
    "nombre",
    "temporal",
    "vista",
    "cache",
  ] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaSostiene capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("runs what the student gives the view", () => {
    const { cuerpo, lateral } = montar(() => (
      <EscenaSostiene capitulo="libre" />
    ));
    pulsar(cuerpo, "Correr");
    recorrer(lateral);
    expect(cuerpo.querySelector('[role="status"]')?.textContent).toContain(
      "Colgante",
    );
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaVtable", () => {
  for (const capitulo of [
    "despacho",
    "tamano",
    "regla",
    "firma",
    "constructor",
    "rebanado",
    "destructor",
  ] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaVtable capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("resolves the call the student picks", () => {
    const { cuerpo, lateral } = montar(() => <EscenaVtable capitulo="libre" />);
    pulsar(cuerpo, "Llamar");
    expect(lateral.textContent).toContain("decide el objeto");
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaCaja", () => {
  for (const capitulo of [
    "construir",
    "llamar",
    "clonar",
    "compartir",
  ] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaCaja capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("shows what sharing does to a copy", () => {
    const { cuerpo } = montar(() => <EscenaCaja capitulo="libre" />);
    elegir(cuerpo.querySelector("select")!, "compartir");
    pulsar(cuerpo, "+ Cuadrado");
    pulsar(cuerpo, "Copiar el último");
    pulsar(cuerpo, "Escalar el último");
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaDecidir", () => {
  for (const capitulo of ["total", "costo", "elegir"] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaDecidir capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });
});

describe("EscenaGarantia", () => {
  for (const capitulo of ["sin", "basica", "fuerte", "costo"] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaGarantia capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("runs the recipe the student picks", () => {
    const { cuerpo, lateral } = montar(() => (
      <EscenaGarantia capitulo="libre" />
    ));
    pulsar(cuerpo, "Correr");
    recorrer(lateral);
    expect(cuerpo.querySelector('[role="status"]')?.textContent).toContain(
      "invariante",
    );
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaLanzar", () => {
  for (const capitulo of ["relanzar", "captura", "noexcept"] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaLanzar capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });
});

describe("EscenaRieles", () => {
  for (const capitulo of [
    "magico",
    "razon",
    "cadena",
    "orden-cadena",
    "recuperar",
    "leer",
    "monto",
    "costo",
    "elegir",
  ] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaRieles capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("runs the chain the student picks", () => {
    const { cuerpo, lateral } = montar(() => <EscenaRieles capitulo="libre" />);
    pulsar(cuerpo, "Correr");
    recorrer(lateral);
    expect(lateral.textContent).toContain("and_then(positivo)");
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaPegar", () => {
  for (const capitulo of ["pegar", "cuenta", "macro"] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaPegar capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("lets the student reach both orders", () => {
    const { cuerpo } = montar(() => <EscenaPegar capitulo="libre" />);
    pulsar(cuerpo, "Preprocesar");
    elegir(cuerpo.querySelector("select")!, "despues");
    pulsar(cuerpo, "Preprocesar");
    expect(cuerpo.textContent).not.toContain("Pendiente");
  });
});

describe("EscenaFrontera", () => {
  for (const capitulo of [
    "resumen",
    "frontera",
    "ayudante",
    "fragmento",
    "partes",
    "migrar",
    "publicar",
    "std",
    "hoy",
  ] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaFrontera capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("compiles the use the student picks", () => {
    const { cuerpo } = montar(() => <EscenaFrontera capitulo="libre" />);
    pulsar(cuerpo, "Compilar main");
    controlDe("p")!.siguiente();
    flush();
    expect(cuerpo.querySelector('[role="status"]')?.textContent).toContain(
      "[module.interface]",
    );
  });
});

describe("EscenaOrdenModulos", () => {
  for (const capitulo of [
    "orden",
    "paralelo",
    "cambio",
    "ciclo",
    "escaneo",
  ] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => (
        <EscenaOrdenModulos capitulo={capitulo} />
      ));
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("applies the change the student picks", () => {
    const { cuerpo } = montar(() => <EscenaOrdenModulos capitulo="libre" />);
    pulsar(cuerpo, "Aplicar cambio");
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaHilos", () => {
  for (const capitulo of Object.keys(CAPITULOS_HILOS) as CapituloHilos[])
    it(`walks ${capitulo} with no scene errors`, () => {
      const { lateral } = montar(() => <EscenaHilos capitulo={capitulo} />);
      recorrer(lateral);
    });

  it("lets the student lose a count, step by step", () => {
    const { cuerpo } = montar(() => <EscenaHilos capitulo="libre" />);
    for (const quien of ["a", "b", "a", "b", "a", "b"])
      pulsar(cuerpo, `Avanza hilo ${quien}`);
    expect(cuerpo.textContent).toContain("Logrado");
  });

  it("starts a bench on the program it is given", () => {
    const { cuerpo } = montar(() => (
      <EscenaHilos capitulo="libre" banco="cola-if" />
    ));
    expect(cuerpo.textContent).toContain("Avanza productor");
  });
});

describe("EscenaCarrera", () => {
  for (const capitulo of ["casos", "campos"] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaCarrera capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("tests the pair the student picks", () => {
    const { cuerpo, lateral } = montar(() => (
      <EscenaCarrera capitulo="libre" />
    ));
    pulsar(cuerpo, "Probar");
    recorrer(lateral);
    expect(lateral.textContent).toContain("carrera de datos");
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaOptimizador", () => {
  for (const capitulo of [
    "crece",
    "limpia",
    "sin-signo",
    "lee",
    "atras",
    "erroneo",
  ] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => (
        <EscenaOptimizador capitulo={capitulo} />
      ));
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("compiles the variant the student picks", () => {
    const { cuerpo } = montar(() => <EscenaOptimizador capitulo="libre" />);
    pulsar(cuerpo, "Compilar con -O2");
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaCategorias", () => {
  for (const capitulo of ["categorias", "movido"] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => (
        <EscenaCategorias capitulo={capitulo} />
      ));
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("tells a wrong guess", () => {
    const { cuerpo } = montar(() => <EscenaCategorias capitulo="libre" />);
    pulsar(cuerpo, "Comprobar");
    expect(cuerpo.querySelector('[role="status"]')?.textContent).toContain(
      "Dijiste",
    );
  });
});

describe("EscenaCasos", () => {
  for (const capitulo of [
    "contrato",
    "junto",
    "aritmetica",
    "formas",
    "precondicion",
    "herramientas",
  ] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaCasos capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });
});

describe("EscenaBytes", () => {
  for (const capitulo of ["alias", "desalineado"] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaBytes capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });
});

describe("EscenaRevisar", () => {
  for (const capitulo of ["suma", "copia"] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaRevisar capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("sends the packet the student picks", () => {
    const { cuerpo } = montar(() => <EscenaRevisar capitulo="libre" />);
    pulsar(cuerpo, "Enviar paquete");
    expect(cuerpo.textContent).toContain("copia válida");
  });
});

describe("EscenaTornasol", () => {
  for (const capitulo of [
    ...(Object.keys(CAPITULOS_TORNASOL) as CapituloTornasol[]),
    "instrucciones",
    "elegir",
  ] as const)
    it(`walks ${capitulo} without a scene error`, () => {
      const { lateral } = montar(() => <EscenaTornasol capitulo={capitulo} />);
      recorrer(lateral);
    });

  it("runs the test the student picks", () => {
    const { cuerpo, lateral } = montar(() => (
      <EscenaTornasol capitulo="libre" />
    ));
    pulsar(cuerpo, "Correr");
    recorrer(lateral);
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaNucleos", () => {
  for (const capitulo of ["dos", "valla"] as const)
    it(`walks ${capitulo}`, () => {
      const { lateral } = montar(() => <EscenaNucleos capitulo={capitulo} />);
      recorrer(lateral);
    });

  it("lets the student drain the buffers", () => {
    const { cuerpo } = montar(() => <EscenaNucleos capitulo="libre" />);
    for (const b of [
      "Avanza hilo 1",
      "Avanza hilo 2",
      "Avanza hilo 1",
      "Avanza hilo 2",
      "Vacía búfer 0",
      "Vacía búfer 1",
    ])
      pulsar(cuerpo, b);
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaAtomico", () => {
  it("walks the worked run and goes on by hand", () => {
    const { cuerpo, lateral } = montar(() => <EscenaAtomico />);
    expect(recorrer(lateral)).toBe(2);
    pulsar(cuerpo, "store(1)");
    pulsar(cuerpo, "compare_exchange(e, 5)");
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaSpsc", () => {
  it("walks the worked example", () => {
    const { lateral } = montar(() => <EscenaSpsc capitulo="resuelto" />);
    expect(recorrer(lateral)).toBe(2);
  });

  it("walks the private copy", () => {
    const { lateral } = montar(() => <EscenaSpsc capitulo="copia" />);
    expect(recorrer(lateral)).toBe(1);
  });

  it("fills and rejects on the bench", () => {
    const { cuerpo } = montar(() => <EscenaSpsc capitulo="libre" />);
    pulsar(cuerpo, "poner(1)");
    pulsar(cuerpo, "poner(2)");
    pulsar(cuerpo, "poner(3)");
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaLinea", () => {
  it("walks the measure", () => {
    const { lateral } = montar(() => <EscenaLinea />);
    expect(recorrer(lateral)).toBe(1);
  });
});

describe("EscenaRedes", () => {
  for (const capitulo of [
    "silencio",
    "informe",
    "redes",
    "familia",
    "fuzzer",
    "borrado",
  ] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaRedes capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("tries the net the student picks", () => {
    const { cuerpo } = montar(() => <EscenaRedes capitulo="libre" />);
    pulsar(cuerpo, "Probar");
    expect(cuerpo.textContent).toContain("no lo ve");
  });
});

describe("EscenaSombra", () => {
  for (const capitulo of ["sombra", "leer", "liberar"] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaSombra capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("runs the access the student picks", () => {
    const { cuerpo } = montar(() => <EscenaSombra capitulo="libre" />);
    pulsar(cuerpo, "Acceder");
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaMedidas", () => {
  for (const capitulo of [
    "optimizar",
    "sanitizador",
    "ruido",
    "localidad",
    "flat-insertar",
    "flat-leer",
    "corrutina",
  ] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaMedidas capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });
});

describe("EscenaResumen", () => {
  for (const capitulo of ["resumir", "amdahl"] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaResumen capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("recomputes with the student's numbers", () => {
    const { cuerpo } = montar(() => <EscenaResumen capitulo="amdahl-libre" />);
    pulsar(cuerpo, "Calcular");
    expect(cuerpo.textContent).toContain("Calcular");
  });
});

describe("EscenaCorrutina", () => {
  for (const capitulo of [
    "normal",
    "a-mano",
    "traza",
    "arranca",
    "final",
    "dueno",
    "fuga",
    "parametro",
    "por-valor",
  ] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaCorrutina capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("calls siguiente from the bench", () => {
    const { cuerpo } = montar(() => <EscenaCorrutina capitulo="libre" />);
    pulsar(cuerpo, "g.siguiente()");
    pulsar(cuerpo, "Destruir g");
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaAwaiter", () => {
  for (const capitulo of [
    "palabras",
    "preguntas",
    "varios",
    "espera",
    "listo",
    "perdido",
    "bloquear",
  ] as const)
    it(`walks ${capitulo} with its question`, () => {
      const { lateral } = montar(() => <EscenaAwaiter capitulo={capitulo} />);
      expect(recorrer(lateral)).toBe(1);
    });

  it("runs the awaiter the student picks", () => {
    const { cuerpo, lateral } = montar(() => (
      <EscenaAwaiter capitulo="libre" />
    ));
    pulsar(cuerpo, "Correr");
    recorrer(lateral);
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaPlanificador", () => {
  for (const capitulo of ["dueno", "ceder", "listo"] as const)
    it(`walks ${capitulo} with its question`, () => {
      const { lateral } = montar(() => (
        <EscenaPlanificador capitulo={capitulo} />
      ));
      expect(recorrer(lateral)).toBe(1);
    });

  it("runs the tasks the student picks", () => {
    const { cuerpo, lateral } = montar(() => (
      <EscenaPlanificador capitulo="libre" />
    ));
    pulsar(cuerpo, "Correr");
    recorrer(lateral);
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaDeducir", () => {
  for (const capitulo of [
    "cuatro",
    "deducir",
    "reglas",
    "indice",
    "encadenar",
    "lambda",
  ] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaDeducir capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("deduces the call the student picks", () => {
    const { cuerpo } = montar(() => <EscenaDeducir capitulo="libre" />);
    elegir(cuerpo.querySelector("select")!, "mover-const");
    pulsar(cuerpo, "Deducir");
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaFlatMap", () => {
  for (const capitulo of ["disposicion", "buscar", "invalidar"] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaFlatMap capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("keeps the table between operations", () => {
    const { cuerpo } = montar(() => <EscenaFlatMap capitulo="libre" />);
    pulsar(cuerpo, "Insertar");
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaMdspan", () => {
  for (const capitulo of ["indice", "layout"] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaMdspan capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("reads the cell the student picks", () => {
    const { cuerpo } = montar(() => <EscenaMdspan capitulo="libre" />);
    pulsar(cuerpo, "Leer");
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaPiezas", () => {
  for (const capitulo of [
    "print",
    "generador",
    "consteval",
    "promesas",
    "copia",
    "hoy",
  ] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaPiezas capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("formats the value the student picks", () => {
    const { cuerpo } = montar(() => <EscenaPiezas capitulo="libre" />);
    pulsar(cuerpo, "Imprimir");
    expect(cuerpo.textContent).toContain("003.14");
  });
});

describe("EscenaEnlace", () => {
  for (const capitulo of Object.keys(CAPITULOS_ENLACE) as CapituloEnlace[])
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaEnlace capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("links the header as the student repaired it", () => {
    const { cuerpo, lateral } = montar(() => <EscenaEnlace capitulo="libre" />);
    pulsar(cuerpo, "Enlazar");
    recorrer(lateral);
    expect(lateral.textContent).toContain("capacidad");
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaDosFormas", () => {
  for (const capitulo of ["punto", "registro"] as const)
    it(`walks ${capitulo} with its question`, () => {
      const { lateral } = montar(() => <EscenaDosFormas capitulo={capitulo} />);
      expect(recorrer(lateral)).toBe(1);
    });
});

describe("EscenaNorma", () => {
  for (const capitulo of ["camino", "voto", "preguntas", "tabla"] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaNorma capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("counts the votes the student picks", () => {
    const { cuerpo } = montar(() => <EscenaNorma capitulo="libre-voto" />);
    pulsar(cuerpo, "Contar");
    expect(cuerpo.textContent).toContain("Logrado");
  });

  it("answers the four questions for what the student picks", () => {
    const { cuerpo } = montar(() => <EscenaNorma capitulo="libre-preguntas" />);
    pulsar(cuerpo, "Preguntar");
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaNuevo26", () => {
  for (const capitulo of [
    "borrar",
    "ignorar",
    "indice",
    "enlaces",
    "embed",
    "erroneo",
  ] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaNuevo26 capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("compiles the index the student picks", () => {
    const { cuerpo } = montar(() => <EscenaNuevo26 capitulo="libre" />);
    pulsar(cuerpo, "Compilar");
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaEnSitio", () => {
  for (const capitulo of ["memoria", "anadir", "vida", "errores"] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaEnSitio capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("fills the container the student keeps", () => {
    const { cuerpo } = montar(() => <EscenaEnSitio capitulo="libre" />);
    for (let k = 0; k < 4; k++) pulsar(cuerpo, "Añadir");
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaHive", () => {
  for (const capitulo of ["vector", "bloques"] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaHive capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("leaves a hole where the student erases", () => {
    const { cuerpo } = montar(() => <EscenaHive capitulo="libre" />);
    pulsar(cuerpo, "Borrar");
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaEnvoltorios", () => {
  for (const capitulo of ["optional", "funcion", "valor"] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => (
        <EscenaEnvoltorios capitulo={capitulo} />
      ));
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("tries the wrapper the student picks", () => {
    const { cuerpo } = montar(() => <EscenaEnvoltorios capitulo="libre" />);
    pulsar(cuerpo, "Probar");
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaSimd", () => {
  it("walks vec with its questions", () => {
    const { lateral } = montar(() => <EscenaSimd capitulo="vec" />);
    expect(recorrer(lateral)).toBeGreaterThan(0);
  });
});

describe("EscenaRetirar", () => {
  for (const capitulo of ["problema", "hazard", "rcu"] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaRetirar capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("lets the student free too early", () => {
    const { cuerpo } = montar(() => <EscenaRetirar capitulo="libre" />);
    for (const b of [
      "Lector carga",
      "Escritor reemplaza",
      "Escritor libera",
      "Lector usa",
    ])
      pulsar(cuerpo, b);
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaReflejo", () => {
  for (const capitulo of [
    "problema",
    "ida",
    "cuando",
    "preguntar",
    "contexto",
    "constante",
    "hoy",
  ] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaReflejo capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("answers the query the student picks", () => {
    const { cuerpo } = montar(() => <EscenaReflejo capitulo="libre" />);
    pulsar(cuerpo, "Preguntar");
    expect(cuerpo.textContent).toContain('"x"');
  });
});

describe("EscenaExpansion", () => {
  for (const capitulo of ["bucle", "enum", "campo", "json"] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaExpansion capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("grows the struct the student edits", () => {
    const { cuerpo } = montar(() => <EscenaExpansion capitulo="libre" />);
    pulsar(cuerpo, "Añadir campo");
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaGenerar", () => {
  for (const capitulo of ["agregado", "soa", "anotar"] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaGenerar capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });
});

describe("EscenaTablaMano", () => {
  for (const capitulo of ["puntero", "tabla"] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaTablaMano capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("compiles the change the student picks", () => {
    const { cuerpo } = montar(() => <EscenaTablaMano capitulo="libre" />);
    pulsar(cuerpo, "Compilar");
    expect(cuerpo.textContent).toContain("x=3 y=4");
  });
});

describe("EscenaContrato", () => {
  for (const capitulo of [
    "estado",
    "salidas",
    "partes",
    "escribir",
    "modos",
    "despliegue",
    "manejador",
    "predicado",
    "suposicion",
    "discusion",
  ] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaContrato capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("runs the call the student picks", () => {
    const { cuerpo } = montar(() => <EscenaContrato capitulo="libre" />);
    pulsar(cuerpo, "Llamar");
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaEndurecido", () => {
  for (const capitulo of ["leer", "costo"] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => (
        <EscenaEndurecido capitulo={capitulo} />
      ));
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });
});

describe("EscenaCubre", () => {
  for (const capitulo of [
    "precondiciones",
    "sinValor",
    "noArregla",
    "hoy",
  ] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaCubre capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("judges the defence the student picks", () => {
    const { cuerpo } = montar(() => <EscenaCubre capitulo="libre" />);
    pulsar(cuerpo, "Probar");
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaGrafo", () => {
  for (const capitulo of ["problema", "piezas", "orden", "otro"] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaGrafo capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("starts nothing until the student does", () => {
    const { cuerpo } = montar(() => <EscenaGrafo capitulo="libre" />);
    pulsar(cuerpo, "Describir");
    pulsar(cuerpo, "Conectar");
    expect(cuerpo.textContent).toContain("Logrado");
    expect(cuerpo.textContent).not.toContain("dobla 2");
    pulsar(cuerpo, "Arrancar");
    expect(cuerpo.textContent).toContain("dobla 2");
  });
});

describe("EscenaCanales", () => {
  for (const capitulo of ["canales", "error", "parada"] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaCanales capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("sends the result down the rail the student picks", () => {
    const { cuerpo } = montar(() => <EscenaCanales capitulo="libre" />);
    pulsar(cuerpo, "Arrancar");
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaDonde", () => {
  for (const capitulo of ["lugares", "mover"] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaDonde capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("runs each part where the student says", () => {
    const { cuerpo } = montar(() => <EscenaDonde capitulo="libre" />);
    pulsar(cuerpo, "Correr");
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

describe("EscenaTodos", () => {
  for (const capitulo of ["todos", "repetir", "corrutinas", "duele"] as const)
    it(`walks ${capitulo} with its questions`, () => {
      const { lateral } = montar(() => <EscenaTodos capitulo={capitulo} />);
      expect(recorrer(lateral)).toBeGreaterThan(0);
    });

  it("waits for both, whoever fails", () => {
    const { cuerpo } = montar(() => <EscenaTodos capitulo="libre" />);
    pulsar(cuerpo, "Arrancar");
    expect(cuerpo.textContent).toContain("Logrado");
  });
});

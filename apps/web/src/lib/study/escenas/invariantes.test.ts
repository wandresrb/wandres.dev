import { describe, expect, test } from "bun:test";
import {
  CAPACIDAD,
  Carrito,
  comprobar,
  leerPrecio,
  suma,
  todoBien,
  type Fallos,
} from "./invariantes";
import {
  CarritoLibre,
  FALLOS_PRUEBA,
  SEMILLA_INICIAL,
  guionCarrito,
  guionPrueba,
  type CapituloCarrito,
} from "./invariantes-guiones";
import {
  bancoCaja,
  bancoRegistro,
  bancoVector,
  bancoVisitas,
  cajaCuadra,
  historialVacio,
  opsCaja,
  opsRegistro,
  opsVector,
  opsVisitas,
  registroCuadra,
  revisar,
  vectorSano,
  visitasCuadran,
} from "./invariantes-mesa";
import {
  OPERACIONES,
  azar,
  correr,
  fallaEn,
  medirGuardar,
  reducir,
} from "./invariantes-prueba";
import {
  FAMOSOS,
  LECTURAS,
  PRECIOS_GUARDAR,
  guionContrato,
  guionGuardar,
  guionMesa,
  medidasGuardar,
} from "./invariantes-tablas";

const estado = (c: Carrito) => comprobar(c.foto());
const cumple = (c: Carrito, id: string) =>
  estado(c).find((r) => r.id === id)!.cumple;

describe("Carrito", () => {
  test("agrega en orden y mantiene el total", () => {
    const c = new Carrito();
    for (const p of [15, 3, 22, 8]) c.agregar(p);
    expect(c.precios).toEqual([3, 8, 15, 22]);
    expect(c.total).toBe(48);
    expect(todoBien(c.foto())).toBe(true);
  });

  test("quitar y rebajar conservan las dos reglas", () => {
    const c = Carrito.desde([3, 8, 15, 22]);
    c.quitar(1);
    expect(c.precios).toEqual([3, 15, 22]);
    c.rebajar(2, 20);
    expect(c.precios).toEqual([2, 3, 15]);
    expect(c.total).toBe(20);
    expect(todoBien(c.foto())).toBe(true);
  });

  test("buscar para en el primer precio mayor si confía en la regla", () => {
    const c = Carrito.desde([3, 8, 15, 22, 30]);
    const con = c.buscar(12, false, false).at(-1)!;
    expect(con.fase).toBe("para");
    expect(con.mirados).toBe(3);
    const sin = c.buscar(12, false, true).at(-1)!;
    expect(sin.fase).toBe("no-esta");
    expect(sin.mirados).toBe(5);
  });

  test("cada fallo rompe la regla que debe", () => {
    const quitar = Carrito.desde([3, 8], { quitarSinRestar: true });
    quitar.quitar(0);
    expect(cumple(quitar, "total")).toBe(false);
    expect(cumple(quitar, "orden")).toBe(true);

    const agregar = Carrito.desde([3, 8], { agregarAlFinal: true });
    agregar.agregar(5);
    expect(cumple(agregar, "orden")).toBe(false);
    expect(cumple(agregar, "total")).toBe(true);

    const rebajar = Carrito.desde([3, 8], { rebajarSinMover: true });
    rebajar.rebajar(1, 7);
    expect(rebajar.precios).toEqual([3, 1]);
    expect(cumple(rebajar, "orden")).toBe(false);
  });

  test("con la regla rota, buscar dice que no está un precio que sí está", () => {
    const c = Carrito.desde([3, 8, 15, 22]);
    c.importar(5);
    expect(c.precios).toContain(5);
    expect(c.buscar(5, false, false).at(-1)!.fase).toBe("para");
  });

  test("no pasa de su capacidad y rechaza posiciones que no existen", () => {
    const c = Carrito.desde([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(c.agregar(9).at(-1)!.fase).toBe("rechaza");
    expect(c.items).toHaveLength(CAPACIDAD);
    expect(c.quitar(9).at(-1)!.fase).toBe("rechaza");
    expect(c.rebajar(0, 1).at(-1)!.fase).toBe("rechaza");
  });

  test("lee los precios que escribe el estudiante", () => {
    expect(leerPrecio(" 12 ")).toBe(12);
    expect(leerPrecio("0")).toBeUndefined();
    expect(leerPrecio("100")).toBeUndefined();
    expect(leerPrecio("x")).toBeUndefined();
  });
});

describe("la prueba que busca sola", () => {
  test("el azar con semilla se repite", () => {
    const a = azar(5);
    const b = azar(5);
    for (let k = 0; k < 50; k++) expect(a()).toBe(b());
  });

  test("sin fallos, las operaciones no rompen nada", () => {
    const r = correr(1, {});
    expect(r.falla).toBeUndefined();
    expect(r.secuencia).toHaveLength(OPERACIONES);
    expect(r.comprobaciones).toBe(OPERACIONES);
  });

  test("se detiene en la primera operación que rompe", () => {
    for (const semilla of [1, 2, 3, 71]) {
      const fallos = FALLOS_PRUEBA.largo;
      const r = correr(semilla, fallos);
      expect(r.falla).toBeDefined();
      expect(r.secuencia).toHaveLength(r.falla! + 1);
      expect(fallaEn(r.secuencia, fallos)).toBe(r.falla);
      expect(correr(semilla, fallos).secuencia).toEqual(r.secuencia);
    }
  });

  test("reduce a una secuencia que aún falla y a la que no le sobra nada", () => {
    for (const cual of ["quitar", "largo"] as const) {
      const fallos = FALLOS_PRUEBA[cual];
      for (const semilla of [SEMILLA_INICIAL, 2, 9, 30]) {
        const { final } = reducir(correr(semilla, fallos).secuencia, fallos);
        expect(fallaEn(final, fallos)).toBe(final.length - 1);
        for (let k = 0; k < final.length; k++) {
          const sin = final.filter((_, j) => j !== k);
          expect(fallaEn(sin, fallos)).toBeUndefined();
        }
      }
    }
  });

  test("el fallo de quitar se reduce a dos operaciones y el de largo a cinco", () => {
    const f = (cual: "quitar" | "largo") => {
      const fallos = FALLOS_PRUEBA[cual];
      return reducir(correr(SEMILLA_INICIAL, fallos).secuencia, fallos).final;
    };
    expect(f("quitar")).toHaveLength(2);
    expect(f("largo")).toHaveLength(5);
  });

  test("una comprobación débil no ve el fallo y comprobar al final no lo ubica", () => {
    const fallos = { quitarSinRestar: true };
    const debil = correr(11, fallos, { tope: 1000, debil: true });
    expect(debil.falla).toBeUndefined();
    expect(debil.final.total).not.toBe(suma(debil.final.items));
    const final = correr(11, fallos, { tope: 1000, cada: 1000 });
    expect(final.falla).toBe(999);
    expect(correr(11, fallos, { tope: 1000 }).falla).toBeLessThan(20);
  });

  test("mide guardar contra sumar: se cruzan y luego gana guardar", () => {
    expect(medirGuardar(8, 0)).toEqual({
      lecturas: 0,
      guardando: 100,
      sumando: 0,
    });
    const medidas = medidasGuardar();
    expect(medidas).toHaveLength(LECTURAS.length);
    expect(medidas[2]!.guardando).toBeGreaterThan(medidas[2]!.sumando);
    expect(medidas[3]!.guardando).toBeLessThan(medidas[3]!.sumando);
    expect(medidas.at(-1)!.sumando).toBe(LECTURAS.at(-1)! * PRECIOS_GUARDAR);
  });
});

describe("la prueba de una afirmación", () => {
  test("distingue un invariante de lo que vale a veces", () => {
    expect(
      revisar(bancoVisitas, visitasCuadran, opsVisitas).every((f) => f.vale),
    ).toBe(true);
    const vacio = revisar(bancoVisitas, historialVacio, opsVisitas);
    expect(vacio[0]!.vale).toBe(true);
    expect(vacio[1]!.vale).toBe(false);
  });

  test("quitar sin restar se rompe, y restar después de borrar también", () => {
    const filas = (f: "olvida" | "bien" | "al-reves") =>
      revisar(bancoCaja, cajaCuadra, opsCaja(f)).map((x) => x.vale);
    expect(filas("olvida")).toEqual([true, true, false]);
    expect(filas("bien")).toEqual([true, true, true]);
    expect(filas("al-reves")).toEqual([true, true, false]);
  });

  test("halla los dos fallos del vector y su arreglo los quita", () => {
    const rotos = revisar(bancoVector, vectorSano, opsVector(false));
    expect(rotos.map((f) => f.vale)).toEqual([true, false, false]);
    expect(rotos[2]!.despues[1]!.valor).toBe("−1");
    expect(
      revisar(bancoVector, vectorSano, opsVector(true)).every((f) => f.vale),
    ).toBe(true);
  });

  test("cambiar_correo rompe el registro hasta tocar las dos partes", () => {
    const filas = (a: boolean) =>
      revisar(bancoRegistro, registroCuadra, opsRegistro(a)).map((f) => f.vale);
    expect(filas(false)).toEqual([true, true, false]);
    expect(filas(true)).toEqual([true, true, true]);
  });

  test("cada fila rota trae el estado que lo demuestra", () => {
    const roto = revisar(bancoCaja, cajaCuadra, opsCaja("olvida"))[2]!;
    expect(roto.probados).toBeGreaterThan(1);
    expect(roto.antes).toBeDefined();
    expect(roto.despues).not.toEqual(roto.antes);
  });
});

describe("los guiones", () => {
  const capitulos: CapituloCarrito[] = [
    "problema",
    "ahorra",
    "redundante",
    "comprobar",
    "espejo",
    "trampas",
    "lejos",
    "resumen",
  ];

  test.each(capitulos)("%s: una pregunta nunca abre el guion", (c) => {
    const pasos = guionCarrito(c);
    expect(pasos[0]!.predice).toBeUndefined();
    expect(pasos.length).toBeGreaterThan(2);
    for (const p of pasos) expect(p.texto.length).toBeGreaterThan(0);
  });

  test("el problema acaba con el total lejos de la suma", () => {
    const f = guionCarrito("problema").at(-1)!;
    expect(f.foto.total).toBe(45);
    expect(suma(f.foto.items)).toBe(30);
    expect(f.reglas.find((r) => r.id === "total")!.cumple).toBe(false);
  });

  test("a mitad de una operación nadie mira, y al terminar sí", () => {
    const pasos = guionCarrito("redundante");
    const medio = pasos.find((p) => p.fase === "coloca")!;
    expect(medio.panel).toBe("sin-mirar");
    expect(medio.foto.total).not.toBe(suma(medio.foto.items));
    const k = pasos.indexOf(medio);
    const fin = pasos.slice(k).find((p) => p.fase === "comprueba")!;
    expect(fin.panel).toBe("visto");
    expect(fin.reglas.every((r) => r.cumple)).toBe(true);
  });

  test("en el fallo lejano la pregunta señala la primera operación que rompe", () => {
    const pasos = guionCarrito("lejos");
    const p = pasos.find((x) => x.predice)!;
    const historia = p.historia;
    const culpable = p.predice!.respuesta as number;
    expect(historia[culpable]!.texto).toBe("importar(5)");
    expect(historia[culpable]!.bien).toBe(false);
    expect(historia.slice(0, culpable).every((h) => h.bien)).toBe(true);
    expect(historia.slice(culpable).every((h) => !h.bien)).toBe(true);
    expect(historia.at(-1)!.texto).toBe("buscar(5)");
    expect(historia[1]!.texto).toBe("importar(30)");
    expect(historia[1]!.bien).toBe(true);
    expect(pasos.indexOf(p)).toBeGreaterThan(culpable + 1);
  });

  test("la búsqueda de la clase para en el 15 con la regla", () => {
    const pasos = guionCarrito("ahorra");
    const p = pasos.find((x) => x.predice)!;
    const quince = pasos[0]!.foto.items.find((x) => x.precio === 15)!;
    expect(p.predice!.respuesta).toBe(quince.id);
  });

  test("comprobar se detiene en la regla del total", () => {
    const p = guionCarrito("comprobar").find((x) => x.predice)!;
    expect(p.predice!.respuesta).toBe("total");
    expect(p.reglas.find((r) => r.id === "total")!.cumple).toBe(false);
  });

  test("la prueba reduce y lo que queda coincide con el modelo", () => {
    const fallos = FALLOS_PRUEBA.largo;
    const pasos = guionPrueba(SEMILLA_INICIAL, "largo");
    const r = correr(SEMILLA_INICIAL, fallos);
    const { final } = reducir(r.secuencia, fallos);
    const fin = pasos.at(-1)!;
    expect(fin.historia.filter((h) => !h.fuera)).toHaveLength(final.length);
    expect(fin.reglas.some((x) => !x.cumple)).toBe(true);
    expect(pasos.some((p) => p.predice?.respuesta === final.length)).toBe(true);
  });

  test("sin fallo la prueba termina limpia tras todas las operaciones", () => {
    const fin = guionPrueba(SEMILLA_INICIAL, "ninguno").at(-1)!;
    expect(fin.reglas.every((r) => r.cumple)).toBe(true);
  });

  test.each(["reconocer", "culpable", "vector", "registro"] as const)(
    "la mesa de %s no revela más filas de las que hay",
    (c) => {
      for (const p of guionMesa(c))
        expect(p.hasta).toBeLessThanOrEqual(p.filas.length);
    },
  );

  test("el contrato señala a quien llama y luego a la operación", () => {
    const pasos = guionContrato();
    const culpas = pasos.flatMap((p) => (p.culpa ? [p.culpa] : []));
    expect(culpas).toEqual(["quien llama", "la operación"]);
    const rechazo = pasos.find((p) => p.culpa === "quien llama")!;
    expect(rechazo.pre.luz).toBe("mal");
    expect(rechazo.despues).toEqual(rechazo.antes);
    const dentro = pasos.find((p) => p.culpa === "la operación")!;
    expect(dentro.pre.luz).toBe("bien");
    expect(dentro.post.luz).toBe("mal");
    expect(dentro.invDespues).toBe("mal");
  });

  test("el guion de guardar revela las medidas en orden", () => {
    const hasta = guionGuardar().map((p) => p.hasta);
    expect(hasta).toEqual([...hasta].sort((a, b) => a - b));
    expect(hasta.at(-1)).toBe(LECTURAS.length);
  });

  test("cada regla famosa vale con sus datos y cae con los rotos", () => {
    for (const f of FAMOSOS) {
      expect(f.cumple(f.datos)).toBe(true);
      expect(f.cumple(f.rotos)).toBe(false);
    }
  });

  test("el carrito libre obedece los fallos que se activan", () => {
    const fallos: Fallos = { agregarAlFinal: true };
    const mesa = new CarritoLibre(fallos);
    const { pasos } = mesa.operar({ op: "agregar", precio: 5 });
    const fin = pasos.at(-1)!;
    expect(fin.fase).toBe("comprueba");
    expect(fin.reglas.find((r) => r.id === "orden")!.cumple).toBe(false);
  });
});

import { describe, expect, test } from "bun:test";
import {
  CAPITULOS,
  CODIGO,
  Lista,
  guionDe,
  leerEntero,
  listaLibre,
  type Foto,
  type Paso,
} from "./lista-enlazada";

const valores = (lista: Lista) => lista.valores();
const ultima = (pasos: readonly Paso[]) => pasos.at(-1)!.foto;
const nodo = (foto: Foto, valor: number | string) =>
  foto.nodos.find((n) => n.valor === valor)!;
const perdidos = (foto: Foto) =>
  foto.nodos.filter((n) => n.perdido).map((n) => n.valor);

const tres = () => {
  const lista = new Lista({ cola: true });
  lista.construir([12, 7, 31]);
  return lista;
};

describe("la lista de la escena", () => {
  test("the first three nodes live at the addresses of the class", () => {
    const f = tres().foto();
    expect(nodo(f, 12)).toMatchObject({ dir: 5000, siguiente: 1200 });
    expect(nodo(f, 7)).toMatchObject({ dir: 1200, siguiente: 8800 });
    expect(nodo(f, 31)).toMatchObject({ dir: 8800, siguiente: null });
    expect(f.refs.cabeza).toBe(5000);
    expect(f.refs.cola).toBe(8800);
  });

  test("inserting after a node touches two links, in order", () => {
    const lista = tres();
    const pasos = lista.insertarTras(1200, 20);
    expect(valores(lista)).toEqual([12, 7, 20, 31]);
    expect(pasos.filter((p) => p.enlace).map((p) => p.enlace)).toEqual([
      { dir: 3000, campo: "siguiente" },
      { dir: 1200, campo: "siguiente" },
    ]);
    expect(perdidos(ultima(pasos))).toEqual([]);
    expect(ultima(pasos).refs.n).toBeUndefined();
  });

  test("the wrong order loses the tail and leaves a node pointing at itself", () => {
    const lista = new Lista({ errores: { primeroAnterior: true } });
    lista.construir([12, 7, 31]);
    const pasos = lista.insertarTras(1200, 20);
    const f = ultima(pasos);
    expect(perdidos(f)).toEqual([31]);
    expect(nodo(f, 20).siguiente).toBe(3000);
  });

  test("reaching position i follows exactly i links", () => {
    const lista = new Lista();
    lista.construir([12, 7, 31, 9, 25]);
    const pasos = lista.llegar(3);
    expect(
      pasos.filter((p) => p.linea?.includes("actual.siguiente")),
    ).toHaveLength(3);
    expect(lista.valorEn(3)).toBe(9);
  });

  test("deleting needs the previous node, and the head is its own case", () => {
    const lista = new Lista();
    lista.construir([12, 7, 31]);
    lista.borrarValor(7);
    expect(valores(lista)).toEqual([12, 31]);
    lista.borrarValor(12);
    expect(valores(lista)).toEqual([31]);
    lista.borrarValor(99);
    expect(valores(lista)).toEqual([31]);
  });

  test("a deleted node leaves memory unless something still points at it", () => {
    const lista = new Lista();
    lista.construir([12, 7]);
    const pasos = lista.borrarValor(7);
    expect(ultima(pasos).nodos.map((n) => n.valor)).toEqual([12]);
  });

  test("three pointers reverse the list and keep every node", () => {
    const lista = new Lista({ cola: true });
    lista.construir([1, 2, 3, 4]);
    const pasos = lista.invertir();
    expect(valores(lista)).toEqual([4, 3, 2, 1]);
    expect(pasos.every((p) => perdidos(p.foto).length === 0)).toBe(true);
    expect(ultima(pasos).refs.cola).toBe(nodo(ultima(pasos), 1).dir);
  });

  test("the trace of the class ends with head and tail on nothing", () => {
    const lista = new Lista({ cola: true });
    lista.alFinal(1);
    lista.alFinal(2);
    lista.alInicio(0);
    expect(valores(lista)).toEqual([0, 1, 2]);
    expect(nodo(lista.foto(), 2).dir).toBe(lista.foto().refs.cola!);
    lista.quitarInicio();
    lista.quitarInicio();
    const pasos = lista.quitarInicio();
    expect(ultima(pasos).refs).toMatchObject({ cabeza: null, cola: null });
    expect(ultima(pasos).nodos).toHaveLength(0);
  });

  test("forgetting the tail leaves it on a deleted node, and the next append is lost", () => {
    const lista = new Lista({ cola: true, errores: { olvidarCola: true } });
    lista.alFinal(1);
    const quitar = lista.quitarInicio();
    expect(nodo(ultima(quitar), 1).borrado).toBe(true);
    expect(ultima(quitar).refs.cola).toBe(nodo(ultima(quitar), 1).dir);
    lista.alFinal(5);
    expect(valores(lista)).toEqual([]);
    expect(perdidos(lista.foto())).toEqual([5]);
  });

  test("appending without moving the tail loses the value of the next append", () => {
    const lista = new Lista({ cola: true, errores: { olvidarAvance: true } });
    lista.construir([1, 2]);
    lista.alFinal(3);
    lista.alFinal(4);
    expect(valores(lista)).toEqual([1, 2, 4]);
    expect(perdidos(lista.foto())).toEqual([3]);
  });

  test("appending without linking leaves the node out of the walk", () => {
    const lista = new Lista({ cola: true, errores: { olvidarEnganche: true } });
    lista.construir([1, 2]);
    lista.alFinal(3);
    expect(valores(lista)).toEqual([1, 2]);
    expect(perdidos(lista.foto())).toEqual([3]);
  });

  test("a double list removes its last node without walking", () => {
    const lista = new Lista({ cola: true, doble: true });
    lista.construir([12, 7, 31]);
    lista.quitarUltimoDoble();
    expect(valores(lista)).toEqual([12, 7]);
    expect(nodo(lista.foto(), 7).siguiente).toBeNull();
    expect(lista.foto().refs.cola).toBe(1200);
  });

  test("two sentinels turn the four end operations into the same two functions", () => {
    const lista = Lista.conCentinelas();
    const { ini, fin } = lista.extremos();
    lista.insertarTrasDoble(ini, 7);
    lista.insertarTrasDoble(lista.anteriorDe(fin), 31);
    lista.insertarTrasDoble(ini, 12);
    expect(lista.valoresEntreCentinelas()).toEqual([12, 7, 31]);
    lista.borrarDoble(lista.siguienteDe(ini));
    lista.borrarDoble(lista.anteriorDe(fin));
    lista.borrarDoble(lista.siguienteDe(ini));
    expect(lista.valoresEntreCentinelas()).toEqual([]);
    expect(lista.siguienteDe(ini)).toBe(fin);
    expect(lista.anteriorDe(fin)).toBe(ini);
  });

  test("the hare meets the tortoise only when there is a cycle", () => {
    const sin = new Lista();
    sin.construir([1, 2, 3, 4]);
    expect(ultima(sin.detectarCiclo()).refs.liebre).toBeNull();
    const con = new Lista();
    con.construir([1, 2, 3, 4, 5, 6]);
    con.cerrarCiclo(6, 3);
    const pasos = con.detectarCiclo();
    const { tortuga, liebre } = ultima(pasos).refs;
    expect(tortuga).toBe(liebre);
    expect(tortuga).toBe(con.encuentro());
  });

  test("a walk over a cycle stops and says it would never end", () => {
    const lista = new Lista({ errores: { primeroAnterior: true } });
    lista.construir([12, 7, 31]);
    lista.insertarTras(1200, 20);
    const pasos = lista.borrarValor(99);
    expect(pasos.at(-1)!.falla).toBe(true);
  });

  test("moving the head while walking loses the whole list", () => {
    const lista = new Lista();
    lista.construir([12, 7, 31]);
    const pasos = lista.recorrerMoviendoCabeza();
    expect(ultima(pasos).refs.cabeza).toBeNull();
    expect(perdidos(ultima(pasos))).toEqual([12, 7, 31]);
  });

  test("a full memory says so instead of breaking", () => {
    const { lista } = listaLibre({});
    for (let i = 0; i < 12; i++) lista.alFinal(i);
    const pasos = lista.alFinal(99);
    expect(pasos.at(-1)!.falla).toBe(true);
    expect(valores(lista)).toHaveLength(12);
  });

  test("the student's values are short integers", () => {
    expect(leerEntero(" 42 ")).toBe(42);
    expect(leerEntero("-7")).toBe(-7);
    expect(leerEntero("12345")).toBeUndefined();
    expect(leerEntero("a")).toBeUndefined();
    expect(leerEntero("")).toBeUndefined();
  });
});

describe("los capítulos", () => {
  for (const capitulo of CAPITULOS)
    test(`${capitulo}: every step points at a real line and asks answerable questions`, () => {
      const { pasos } = guionDe(capitulo, {});
      expect(pasos.length).toBeGreaterThan(3);
      expect(pasos.some((p) => p.predice)).toBe(true);
      for (const p of pasos) {
        if (p.linea)
          expect(
            CODIGO[p.bloque].some((l) => l.includes(p.linea!)),
            `${p.bloque}: ${p.linea}`,
          ).toBe(true);
        if (p.predice?.opciones)
          expect(p.predice.opciones.map((o) => o.valor)).toContain(
            p.predice.respuesta,
          );
        if (p.predice && !p.predice.opciones)
          expect(p.foto.nodos.map((n) => n.dir)).toContain(
            p.predice.respuesta as number,
          );
      }
    });

  test("the error switch changes what happens, not only what is said", () => {
    const bien = guionDe("insertar", {});
    const mal = guionDe("insertar", { primeroAnterior: true });
    expect(perdidos(ultima(bien.pasos))).toEqual([]);
    expect(perdidos(ultima(mal.pasos))).toEqual([31]);
    const cola = guionDe("traza", { olvidarCola: true });
    expect(
      cola.pasos.some((p) =>
        p.foto.nodos.some((n) => n.borrado && n.dir === p.foto.refs.cola),
      ),
    ).toBe(true);
    expect(perdidos(ultima(cola.pasos))).toEqual([5]);
  });

  test("a node weighs what its parts add up to, eight times a plain value", () => {
    const { pasos } = guionDe("peso", {});
    const cuenta = (nombre: string) =>
      pasos.at(-1)!.cuentas?.find((c) => c.nombre === nombre)?.valor;
    expect(cuenta("array: 3 valores")).toBe("12 B");
    expect(cuenta("lista: 3 nodos")).toBe("96 B");
  });

  test("the first walk of the class hides the arrows it asks about", () => {
    const { pasos } = guionDe("nodos", {});
    const preguntas = pasos.filter((p) => p.predice);
    expect(preguntas.length).toBe(3);
    expect(preguntas.every((p) => p.predice?.ciega)).toBe(true);
  });

  test("the words of a broken walk stay short even when it never ends", () => {
    const { pasos } = guionDe("insertar", { primeroAnterior: true });
    expect(pasos.at(-1)!.texto.length).toBeLessThan(160);
  });

  test("the array in the opening really moves its values", () => {
    const { pasos } = guionDe("problema", {});
    expect(ultima(pasos).arreglo?.valores).toEqual([12, 20, 7, 31, 9]);
  });
});

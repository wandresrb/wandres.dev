import { expect, test } from "bun:test";
import {
  CARPETA_HONDA,
  CARPETA_INICIAL,
  agregarArchivo,
  agregarCarpeta,
  arbolDesde,
  basesDe,
  codigoEco,
  colocarArbol,
  fibReal,
  medirCarpetas,
  medirFuncion,
  quitarCarpeta,
  trazarAltura,
  trazarBase,
  trazarBucles,
  trazarConfianza,
  trazarContar,
  trazarCosto,
  trazarCuenta,
  trazarDevolver,
  trazarEco,
  trazarFib,
  trazarGlobal,
  trazarSinAcercarse,
  trazarSuma,
} from "./recursion";

test("contar adds every file, however deep the folders go", () => {
  const pasos = trazarContar(CARPETA_HONDA);
  expect(pasos.at(-1)!.total).toBe(medirCarpetas(CARPETA_HONDA).archivos);
  expect(pasos.at(-1)!.total).toBe(12);
  expect(pasos.at(-1)!.pila).toEqual([]);
});

test("contar answers from the folder with no subfolders upwards", () => {
  const pasos = trazarContar(CARPETA_INICIAL);
  const primera = pasos.find((p) => p.fase === "devuelve")!;
  expect(primera.activa).toBe("D");
  expect(primera.pila).toEqual(["A", "B", "D"]);
});

test("two nested loops reach three levels and miss what lies deeper", () => {
  const cabe = trazarBucles(CARPETA_INICIAL).at(-1)!;
  expect(cabe.total).toBe(8);
  expect(cabe.fuera).toEqual([]);
  const honda = trazarBucles(CARPETA_HONDA).at(-1)!;
  expect(honda.total).toBe(8);
  expect(honda.real).toBe(12);
  expect(honda.fuera).toEqual(["E"]);
});

test("the folder tree is edited within what fits on the stage", () => {
  const una = agregarCarpeta(CARPETA_INICIAL, "C");
  expect(una.ok && medirCarpetas(una.raiz).carpetas).toBe(5);
  const archivo = agregarArchivo(CARPETA_INICIAL, "C");
  expect(archivo.ok && medirCarpetas(archivo.raiz).archivos).toBe(9);
  const quitada = quitarCarpeta(CARPETA_INICIAL, "B");
  expect(quitada.ok && medirCarpetas(quitada.raiz).carpetas).toBe(2);
  expect(quitarCarpeta(CARPETA_INICIAL, "A").ok).toBe(false);
  let raiz = CARPETA_INICIAL;
  let hoja = "D";
  let tope = false;
  for (let k = 0; k < 8; k += 1) {
    const r = agregarCarpeta(raiz, hoja);
    if (!r.ok) {
      tope = true;
      break;
    }
    raiz = r.raiz;
    hoja = r.nueva;
  }
  expect(tope).toBe(true);
});

test("a wrong base case is dragged up to the answer", () => {
  expect(trazarBase([4, 7, 2], "suma", 0).at(-1)!.respuestas[0]).toBe(13);
  expect(trazarBase([4, 7, 2], "suma", 1).at(-1)!.respuestas[0]).toBe(14);
  expect(trazarBase([4, 7, 2], "producto", 1).at(-1)!.respuestas[0]).toBe(56);
  expect(trazarBase([4, 7, 2], "producto", 0).at(-1)!.respuestas[0]).toBe(0);
  expect(trazarBase([-4, -7], "mayor", -7).at(-1)!.respuestas[0]).toBe(-4);
  expect(trazarBase([-4, -7], "mayor", 0).at(-1)!.respuestas[0]).toBe(0);
});

test("the base case of a problem depends on the problem", () => {
  const correcta = (p: "suma" | "producto" | "mayor") =>
    basesDe(p, [4, 7, 2]).find((b) => b.correcta)!.valor;
  expect(correcta("suma")).toBe(0);
  expect(correcta("producto")).toBe(1);
  expect(correcta("mayor")).toBe(2);
  expect(trazarBase([4, 7, 2], "suma", 0, true).some((p) => p.pregunta)).toBe(
    true,
  );
});

test("suma goes down without adding and adds on the way back", () => {
  const pasos = trazarSuma([4, 7, 2]);
  const base = pasos.find((p) => p.fase === "base")!;
  expect(base.sumas).toBe(0);
  expect(base.marcos.map((m) => m.arg)).toEqual([
    "i = 0",
    "i = 1",
    "i = 2",
    "i = 3",
  ]);
  const recibidas = pasos.filter((p) => p.fase === "recibe");
  expect(recibidas.map((p) => p.vuelo?.valor)).toEqual(["0", "2", "9"]);
  expect(recibidas.map((p) => p.marcos.length)).toEqual([3, 2, 1]);
  expect(pasos.at(-1)!.devuelto).toBe("13");
  expect(pasos.at(-1)!.marcos).toEqual([]);
  expect(pasos.at(-1)!.maximo).toBe(4);
  expect(pasos.at(-1)!.sumas).toBe(3);
});

test("the questions of suma do not show their answer", () => {
  const pasos = trazarSuma([4, 7, 2], true);
  const pregunta = pasos.findIndex((p) => p.pregunta?.respuesta === "9");
  expect(pregunta).toBeGreaterThan(0);
  expect(pasos[pregunta]!.marcos.at(-1)!.espera).toBe("2 + 0");
  expect(pasos[pregunta]!.marcos.at(-2)!.espera).toBe("7 + ?");
});

test("what stands after the call runs on the way back, reversed", () => {
  const texto = (antes: boolean, despues: boolean) =>
    trazarEco(3, antes, despues)
      .at(-1)!
      .salida.map((s) => s.valor)
      .join(" ");
  expect(texto(true, true)).toBe("3 2 1 1 2 3");
  expect(texto(true, false)).toBe("3 2 1");
  expect(texto(false, true)).toBe("1 2 3");
  const salida = trazarEco(2, true, true).at(-1)!.salida;
  expect(salida.map((s) => s.momento)).toEqual([
    "baja",
    "baja",
    "vuelve",
    "vuelve",
  ]);
  expect(codigoEco(false, true).some((l) => l.clave === "antes")).toBe(false);
});

test("without devolver the value stops one call above", () => {
  expect(trazarDevolver([4, 7, 2], true).at(-1)!.devuelto).toBe("13");
  const mal = trazarDevolver([4, 7, 2], false);
  expect(mal.at(-1)!.devuelto).toBe("nada");
  expect(
    mal.filter((p) => p.fase === "recibe").map((p) => p.vuelo?.valor),
  ).toEqual(["0", "nada", "nada"]);
  expect(mal.some((p) => p.pregunta?.respuesta === "nada")).toBe(true);
});

test("a call that does not get closer fills the stack", () => {
  const pasos = trazarSinAcercarse("cuenta_atras", 4, 6);
  expect(pasos.at(-1)!.desbordo).toBe(true);
  expect(pasos.at(-1)!.marcos.length).toBe(6);
  expect(new Set(pasos.at(-1)!.marcos.map((m) => m.arg)).size).toBe(1);
  expect(trazarSinAcercarse("cuenta_atras", 0).at(-1)!.desbordo).toBe(false);
});

test("mitad_mal lands on 0 from even numbers and jumps it from odd ones", () => {
  const par = trazarSinAcercarse("mitad_mal", 6);
  expect(par.at(-1)!.desbordo).toBe(false);
  expect(par.at(-1)!.devuelto).toBe("3");
  const impar = trazarSinAcercarse("mitad_mal", 5);
  expect(impar.at(-1)!.desbordo).toBe(true);
  expect(
    impar
      .at(-1)!
      .marcos.slice(0, 4)
      .map((m) => m.n),
  ).toEqual([5, 3, 1, -1]);
  const arreglada = trazarSinAcercarse("mitad", 5);
  expect(arreglada.at(-1)!.desbordo).toBe(false);
  expect(arreglada.at(-1)!.devuelto).toBe("3");
});

test("a global variable drags the first call into the second", () => {
  const pasos = trazarGlobal([4, 7, 2]);
  expect(pasos.at(-1)!.acumulado).toBe(26);
  const primera = pasos.find((p) => p.fase === "fin-llamada")!;
  expect(primera.acumulado).toBe(13);
  expect(primera.pregunta?.respuesta).toBe("26");
});

test("cuenta counts x and builds its code a piece at a time", () => {
  const pasos = trazarCuenta([3, 1, 3, 3], 3, true);
  expect(pasos.at(-1)!.devuelto).toBe("3");
  const receta = pasos.filter((p) => p.fase === "receta");
  expect(receta.filter((p) => p.pregunta).length).toBeGreaterThanOrEqual(3);
  const visibles = receta.map((p) => p.visibles!);
  expect([...visibles].sort((x, y) => x - y)).toEqual(visibles);
  expect(trazarCuenta([1, 2], 9).at(-1)!.devuelto).toBe("0");
});

test("the dominoes fall from the base up only when the function is right", () => {
  const bien = trazarConfianza([4, 7, 2], "correcta");
  expect(bien.at(-1)!.caidas).toEqual([3, 2, 1, 0]);
  expect(bien.at(-1)!.falla).toBeUndefined();
  const base = trazarConfianza([4, 7, 2], "base-mal");
  expect(base.at(-1)!.caidas).toEqual([]);
  expect(base.at(-1)!.falla).toBe(3);
  const pierde = trazarConfianza([4, 7, 2], "pierde");
  expect(pierde.at(-1)!.caidas).toEqual([3]);
  expect(pierde.at(-1)!.falla).toBe(2);
  expect(trazarConfianza([0, 7], "pierde").at(-1)!.falla).toBe(1);
  const queda = trazarConfianza([4, 7, 2], "no-baja");
  expect(queda.at(-1)!.caidas).toEqual([3]);
  expect(queda.at(-1)!.falla).toBe(2);
});

test("the example tree of the topic has the heights of the text", () => {
  const raiz = arbolDesde([8, 3, 10, 6]);
  const fin = trazarAltura(raiz, "altura").at(-1)!;
  expect(fin.respuestas).toMatchObject({ r: 3, rI: 2, rD: 1, rID: 1 });
  expect(fin.maximo).toBe(4);
  expect(fin.llamadas).toBe(9);
});

test("the leaves of a tree need a second base case", () => {
  const raiz = arbolDesde([8, 3, 10, 6]);
  const pasos = trazarAltura(raiz, "hojas");
  expect(pasos.at(-1)!.respuestas.r).toBe(2);
  expect(pasos.filter((p) => p.fase === "hoja").length).toBe(2);
  expect(pasos.filter((p) => p.fase === "vacio").length).toBeGreaterThan(0);
});

test("the stack grows with the depth, not with the number of calls", () => {
  const cadena = trazarAltura(arbolDesde([1, 2, 3, 4, 5]), "altura").at(-1)!;
  const plano = trazarAltura(arbolDesde([4, 2, 6, 1, 3]), "altura").at(-1)!;
  expect(cadena.llamadas).toBe(11);
  expect(plano.llamadas).toBe(11);
  expect(cadena.maximo).toBe(6);
  expect(plano.maximo).toBe(4);
});

test("fib repeats its work, and remembering removes the repetition", () => {
  const fin = trazarFib(5, false).at(-1)!;
  expect(fin.total).toBe(15);
  expect(fin.veces).toMatchObject({ 0: 3, 1: 5, 2: 3, 3: 2, 4: 1, 5: 1 });
  expect(fin.llamadas[0]!.valor).toBe(fibReal(5));
  const memo = trazarFib(5, true).at(-1)!;
  expect(memo.total).toBe(9);
  expect(memo.llamadas[0]!.valor).toBe(5);
  expect(memo.llamadas.filter((l) => l.memo).length).toBe(3);
});

test("the question about fib holds the real count", () => {
  const p = trazarFib(5, false, true)[0]!.pregunta!;
  expect(p.respuesta).toBe("3");
  expect(p.opciones).toContain("3");
});

test("the costs of the text are measured", () => {
  expect(medirFuncion("suma", 64)).toMatchObject({ llamadas: 65, marcos: 65 });
  expect(medirFuncion("bucle", 64)).toMatchObject({ llamadas: 1, marcos: 1 });
  expect(medirFuncion("altura-cadena", 63)).toMatchObject({
    llamadas: 127,
    marcos: 64,
  });
  expect(medirFuncion("altura-equilibrado", 63)).toMatchObject({
    llamadas: 127,
    marcos: 7,
  });
  expect(medirFuncion("fib", 20).llamadas).toBe(21891);
  expect(medirFuncion("fib-memo", 20).llamadas).toBe(39);
});

test("the cost chapters carry a series for every mark", () => {
  for (const c of ["memoria", "dos-llamadas"] as const)
    for (const p of trazarCosto(c)) {
      expect(p.llamadas.length).toBe(p.marcas.length);
      expect(p.marcos.length).toBe(p.marcas.length);
    }
  expect(
    trazarCosto("memoria").find((p) => p.pregunta)!.pregunta!.respuesta,
  ).toBe("1001");
});

test("the tree layout keeps siblings apart and parents over their children", () => {
  interface N {
    id: string;
    hijos: N[];
  }
  const h = (id: string, ...hijos: N[]): N => ({ id, hijos });
  const { lugares, hondura, hojas } = colocarArbol(
    h("a", h("b", h("d"), h("e")), h("c")),
    (n) => n.hijos,
    (n) => n.id,
  );
  expect(hojas).toBe(3);
  expect(hondura).toBe(3);
  expect(lugares.get("a")!.x).toBe(1.25);
  expect(lugares.get("b")!.x).toBe(0.5);
  expect(lugares.get("d")!.fila).toBe(2);
});

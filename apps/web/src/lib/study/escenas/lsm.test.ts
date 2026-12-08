import { describe, expect, test } from "bun:test";
import { Lsm, mezclar, type Entrada } from "./lsm";
import {
  Motor,
  medirAtasco,
  medirCarga,
  medirPolitica,
  medirVolumen,
} from "./lsm-medidas";
import { azar } from "./sondeo-medidas";

const texto = (e: readonly Entrada[]) =>
  e.map((x) => `${x.clave}=${x.valor ?? "✝"}`).join(" ");

function delTexto() {
  const l = new Lsm(3);
  l.poner("c", 1);
  l.poner("a", 2);
  l.poner("b", 3);
  l.volcar();
  l.poner("a", 9);
  l.borrar("b");
  l.poner("d", 4);
  l.volcar();
  return l;
}

describe("escribir y volcar", () => {
  test("la memtable ordena lo que llegó en desorden", () => {
    const l = delTexto();
    expect(texto(l.tablas[1]!.entradas)).toBe("a=2 b=3 c=1");
    expect(texto(l.tablas[0]!.entradas)).toBe("a=9 b=✝ d=4");
  });

  test("el registro recupera la memtable tras un apagón", () => {
    const l = new Lsm(3);
    l.poner("x", 1);
    l.poner("y", 2);
    l.poner("x", 3);
    l.apagar();
    expect(l.memtable.length).toBe(0);
    l.recuperar();
    expect(texto(l.memtable)).toBe("x=3 y=2");
    l.volcar();
    expect(l.registro.length).toBe(0);
  });
});

describe("leer va de lo nuevo a lo viejo", () => {
  test("la tabla de lecturas del texto", () => {
    const l = delTexto();
    const sitios = (c: string) => l.leer(c).miradas.length - 1;
    expect(l.leer("a").valor).toBe(9);
    expect(sitios("a")).toBe(1);
    expect(l.leer("b").entrada?.valor).toBeNull();
    expect(sitios("b")).toBe(1);
    expect(l.leer("c").valor).toBe(1);
    expect(sitios("c")).toBe(2);
    expect(l.leer("e").entrada).toBeUndefined();
    expect(sitios("e")).toBe(2);
  });

  test("la lápida en memoria tapa los valores viejos", () => {
    const l = new Lsm(3);
    l.poner("a", 1);
    l.poner("b", 2);
    l.volcar();
    l.poner("a", 3);
    l.volcar();
    l.borrar("b");
    expect(l.leer("a").valor).toBe(3);
    expect(l.leer("b").entrada?.valor).toBeNull();
  });
});

describe("compactar", () => {
  test("el ejemplo del texto, paso a paso", () => {
    const l = delTexto();
    const m = l.compactar()!;
    expect(texto(m.tabla.entradas)).toBe("a=9 c=1 d=4");
    expect(m.pasos.length).toBe(4);
    expect(m.pasos[0]!.sale?.valor).toBe(9);
    expect(m.pasos[0]!.descartadas.length).toBe(1);
    expect(m.pasos[1]!.sale).toBeUndefined();
    expect(m.pasos[1]!.descartadas.length).toBe(2);
    expect(m.pasos[2]!.sale?.clave).toBe("c");
    expect(m.pasos[3]!.sale?.clave).toBe("d");
    expect(l.ocupadas).toBe(3);
  });

  test("la lápida se queda si hay una tabla más vieja", () => {
    const l = new Lsm(1);
    l.poner("k", 1);
    l.volcar();
    l.poner("z", 2);
    l.volcar();
    l.borrar("k");
    l.volcar();
    l.compactar();
    expect(l.leer("k").entrada?.valor).toBeNull();
  });

  test("tirarla antes de tiempo resucita el valor viejo", () => {
    const l = new Lsm(1);
    l.lapidaTemprana = true;
    l.poner("k", 1);
    l.volcar();
    l.poner("z", 2);
    l.volcar();
    l.borrar("k");
    l.volcar();
    l.compactar();
    expect(l.leer("k").valor).toBe(1);
  });

  test("mil operaciones al azar dan lo mismo que un mapa", () => {
    const r = azar(4);
    const l = new Lsm(4);
    const m = new Map<string, number>();
    for (let i = 0; i < 1000; i++) {
      const c = "abcdefghij"[Math.floor(r() * 10)]!;
      const q = r();
      if (q < 0.6) {
        l.poner(c, i);
        m.set(c, i);
      } else if (q < 0.8) {
        l.borrar(c);
        m.delete(c);
      } else {
        const v = l.leer(c).valor;
        expect(v).toBe(m.get(c) ?? null);
      }
      if (l.llena) l.volcar();
      if (l.tablas.length > 3 && r() < 0.5) l.compactar();
      expect(new Map(l.vivas())).toEqual(new Map(m));
    }
  });

  test("mezclar conserva el orden y no pierde claves vivas", () => {
    const e = (id: number, clave: string, valor: number | null) => ({
      id,
      clave,
      valor,
    });
    const { salida } = mezclar(
      [e(5, "b", 1), e(6, "e", null)],
      [e(1, "a", 1), e(2, "e", 2), e(3, "f", 3)],
      true,
    );
    expect(texto(salida)).toBe("a=1 b=1 f=3");
  });
});

describe("el motor y sus políticas", () => {
  const probar = (politica: "nunca" | "tandas" | "niveles", razon: number) => {
    const r = azar(2);
    const m = new Motor({ politica, razon, memtable: 8 });
    const s = new Set<number>();
    for (let i = 0; i < 3000; i++) {
      const c = Math.floor(r() * 300);
      const lapida = r() < 0.2;
      m.escribir(c, lapida);
      if (lapida) s.delete(c);
      else s.add(c);
    }
    for (let c = 0; c < 300; c++) expect(m.leer(c)).toBe(s.has(c));
  };

  test("responden igual que un conjunto", () => {
    probar("nunca", 2);
    probar("tandas", 2);
    probar("tandas", 5);
    probar("niveles", 2);
    probar("niveles", 5);
  });

  test("no se pueden bajar las tres", () => {
    const nunca = medirPolitica({ politica: "nunca", razon: 4 });
    const tandas = medirPolitica({ politica: "tandas", razon: 4 });
    const niveles = medirPolitica({ politica: "niveles", razon: 4 });
    expect(nunca.escritura).toBeLessThan(tandas.escritura);
    expect(tandas.escritura).toBeLessThan(niveles.escritura);
    expect(niveles.lectura).toBeLessThan(tandas.lectura);
    expect(tandas.lectura).toBeLessThan(nunca.lectura);
    expect(niveles.espacio).toBeLessThan(tandas.espacio);
    expect(tandas.espacio).toBeLessThan(nunca.espacio);
  });

  test("compactar hace que el disco escriba más que el usuario", () => {
    const v = medirVolumen(
      6,
      { politica: "niveles", razon: 3, memtable: 32 },
      1000,
    );
    expect(v.usuario.at(-1)).toBe(6000);
    expect(v.disco.at(-1)!).toBeGreaterThan(v.usuario.at(-1)! * 2);
  });

  test("el filtro no cambia ninguna respuesta y abre menos archivos", () => {
    const a = new Motor({
      politica: "tandas",
      razon: 4,
      memtable: 16,
      filtro: true,
    });
    const b = new Motor({ politica: "tandas", razon: 4, memtable: 16 });
    for (let c = 0; c < 2000; c += 2) {
      a.escribir(c);
      b.escribir(c);
    }
    for (let c = 0; c < 2000; c++) expect(a.leer(c)).toBe(b.leer(c));
    expect(a.abiertos).toBeLessThan(b.abiertos / 2);
  });
});

describe("B-tree contra LSM", () => {
  test("leer favorece al B-tree y escribir al LSM", () => {
    const leer = medirCarga({ escrituras: 0 });
    const escribir = medirCarga({ escrituras: 1 });
    expect(leer.arbol.total).toBeLessThan(leer.lsm.total);
    expect(escribir.lsm.total).toBeLessThan(escribir.arbol.total);
  });

  test("con claves ausentes el filtro cambia el resultado", () => {
    const sin = medirCarga({ escrituras: 0, ausentes: 0.9 });
    const con = medirCarga({ escrituras: 0, ausentes: 0.9, filtro: true });
    expect(con.lsm.total).toBeLessThan(sin.lsm.total / 2);
    expect(con.lsm.total).toBeLessThan(con.arbol.total);
  });
});

describe("el atasco", () => {
  test("por debajo del compactador no pasa nada", () => {
    const t = medirAtasco({ ritmo: 3, compactador: 4, limite: 20, ticks: 30 });
    expect(t.every((x) => x.frenadas === 0)).toBe(true);
  });

  test("por encima se acumulan archivos hasta frenar", () => {
    const t = medirAtasco({ ritmo: 6, compactador: 4, limite: 20, ticks: 30 });
    expect(t.at(-1)!.archivos).toBeGreaterThan(14);
    expect(t.at(-1)!.frenadas).toBeGreaterThan(0);
  });
});

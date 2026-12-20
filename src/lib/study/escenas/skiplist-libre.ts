import { Skiplist } from "./skiplist";
import { decir, BUSCAR } from "./skiplist-guiones";
import { coser, moneda, ultimos } from "./skiplist-guiones-moneda";
import {
  fotoDe,
  lineas,
  lugar,
  miraDe,
  parada,
  rutaEntera,
  rutaHasta,
  saltos,
  trenDe,
  trenFinal,
  type PasoSkip,
  type Tono,
} from "./skiplist-foto";

export const NIVELES_LIBRE = 5;
export const MAX_CLAVES = 32;
export const INICIALES = [8, 15, 23, 31, 42, 56, 64, 77];

export type Moneda = "media" | "cuarto" | "cruz";

export const MONEDAS: Record<Moneda, { rotulo: string; p: number }> = {
  media: { rotulo: "1/2", p: 0.5 },
  cuarto: { rotulo: "1/4", p: 0.25 },
  cruz: { rotulo: "siempre cruz", p: 0 },
};

export function listaLibre(
  claves: readonly number[],
  moneda: Moneda,
  semilla: number,
) {
  const s = new Skiplist({ semilla, p: MONEDAS[moneda].p });
  for (const c of claves) s.insertar(c);
  return s;
}

const dato = (nombre: string, valor: string, activa = false) => ({
  nombre,
  valor,
  activa,
});

export function aperturaLibre(s: Skiplist, texto: string): PasoSkip {
  return {
    texto,
    foto: fotoDe(s, { niveles: NIVELES_LIBRE }),
    codigo: lineas(BUSCAR),
    datos: [
      dato("claves", String(s.n)),
      dato("niveles", String(s.nivel + 1)),
      dato("saltos", "0"),
    ],
  };
}

export function buscarLibre(s: Skiplist, x: number, sinBajar: boolean) {
  const b = s.buscar(x, sinBajar ? { hasta: s.nivel } : {});
  const pasos: PasoSkip[] = b.decisiones.map((d, k) => ({
    texto: decir(d, x),
    foto: fotoDe(s, {
      niveles: NIVELES_LIBRE,
      tren: trenDe(d),
      mira: miraDe(d),
      ruta: rutaHasta(b.decisiones, k),
    }),
    codigo: lineas(BUSCAR, d.accion === "avanza" ? [3, 4] : 2),
    datos: [
      dato("buscas", String(x)),
      dato("nivel", String(d.nivel), true),
      dato(
        "saltos",
        String(
          k -
            b.decisiones.slice(0, k).filter((v) => v.accion === "baja").length,
        ),
      ),
    ],
  }));
  pasos.push({
    texto: b.encontrada
      ? `Está: ${saltos(b.saltos)}.`
      : `Termina en ${lugar(b.final)}: dice que ${x} no está.`,
    foto: fotoDe(s, {
      niveles: NIVELES_LIBRE,
      tren: trenFinal(b),
      ruta: rutaEntera(b),
    }),
    codigo: lineas(BUSCAR, 5),
    datos: [
      dato("buscas", String(x)),
      dato("resultado", b.encontrada ? "está" : "no está", true),
      dato("saltos", String(b.saltos)),
    ],
  });
  return { pasos, busqueda: b };
}

export function insertarLibre(s: Skiplist, x: number) {
  if (s.claves().includes(x))
    return {
      altura: 0,
      pasos: [aperturaLibre(s, `${x} ya está: una lista no repite claves.`)],
    };
  const m = moneda(s, x, NIVELES_LIBRE);
  const pasos = [
    ...m.pasos.map(({ etiqueta: _, ...p }) => p),
    ...coser(s, x, m.altura, m.tiros, NIVELES_LIBRE),
    {
      ...aperturaLibre(s, `${x} entró con altura ${m.altura}. Nada se reparó.`),
      tiros: m.tiros,
    },
  ];
  return { altura: m.altura, pasos };
}

export function borrarLibre(s: Skiplist, x: number) {
  if (!s.claves().includes(x))
    return {
      estaba: false,
      pasos: [aperturaLibre(s, `${x} no está: no hay nada que borrar.`)],
    };
  const altura = s.torres().find((t) => t.clave === x)!.altura;
  const marcas: Record<string, Tono> = Object.fromEntries(
    ultimos(s, x).map((p) => [parada(p.en, p.nivel), "foco" as const]),
  );
  const pasos: PasoSkip[] = [
    aperturaLibre(
      s,
      `Para borrar ${x}, se guarda el último nodo de cada nivel.`,
    ),
  ];
  pasos[0]!.foto = fotoDe(s, { niveles: NIVELES_LIBRE, paradas: marcas });
  s.borrar(x, (e) => {
    pasos.push(
      aperturaLibre(s, `Nivel ${e.nivel}: ${lugar(e.de)} se salta a ${x}.`),
    );
    pasos.at(-1)!.foto = fotoDe(s, {
      niveles: NIVELES_LIBRE,
      ...(e.nivel > 0 ? { nueva: { clave: x, altura: e.nivel - 1 } } : {}),
    });
  });
  pasos.push(aperturaLibre(s, `${x} salió. Nada se reparó.`));
  return { estaba: true, altura, pasos };
}

import {
  ANADIR,
  CONSULTAR,
  VEREDICTOS,
  dentroDe,
  flecha,
  fotoDe,
  lineas,
  lugar,
  pasosConsultar,
  type Lugar,
  type PasoBloom,
} from "./filtros-de-bloom-foto";

export const TAMANOS = [11, 17, 23, 31, 41] as const;
export const K_MAXIMO = 7;
export const INICIALES = ["ana", "eva", "elena"];

export function filtroLibre(m: number, k: number, iniciales = INICIALES) {
  const c = lugar({ m, k });
  for (const p of iniciales) {
    c.f.anadir(p);
    c.dentro.push(p);
  }
  return c;
}

export const aperturaLibre = (c: Lugar, texto: string): PasoBloom => ({
  texto,
  foto: fotoDe(c, { pintar: true }),
  codigo: lineas(CONSULTAR),
  datos: [dentroDe(c)],
});

export function anadirLibre(c: Lugar, palabra: string) {
  if (c.dentro.includes(palabra))
    return {
      compartidos: 0,
      pasos: [aperturaLibre(c, `${palabra} ya entró: sus bits ya están a 1.`)],
    };
  const tiros = c.f.tiros(palabra);
  const compartidos = tiros.filter((t) => c.f.bits[t.posicion]).length;
  c.f.anadir(palabra);
  c.dentro.push(palabra);
  return {
    compartidos,
    pasos: [
      {
        texto: `${palabra} enciende ${tiros.map((t) => t.posicion).join(", ")}.${compartidos ? ` Comparte ${compartidos === 1 ? "un bit" : `${compartidos} bits`} con otras.` : ""}`,
        foto: fotoDe(c, {
          pintar: true,
          palabra,
          flechas: tiros.map((t) => flecha(t)),
          tonos: Object.fromEntries(tiros.map((t) => [t.posicion, "foco"])),
        }),
        codigo: lineas(ANADIR, 3),
        datos: [dentroDe(c)],
      },
    ],
  };
}

export function consultarLibre(c: Lugar, palabra: string) {
  const { quiza } = c.f.consultar(palabra);
  const entro = c.dentro.includes(palabra);
  const negativo = !quiza && entro;
  const pasos = pasosConsultar(c, palabra).map((p) => ({
    ...p,
    foto: {
      ...p.foto!,
      pintar: true,
      ...(negativo && p.foto!.veredicto
        ? { veredicto: VEREDICTOS.negativo }
        : {}),
    },
  }));
  return { pasos, quiza, entro, negativo };
}

export function apagarLibre(c: Lugar, palabra: string) {
  const tiros = c.f.tiros(palabra);
  const entro = c.dentro.includes(palabra);
  c.f.apagar(palabra);
  if (entro) c.dentro.splice(c.dentro.indexOf(palabra), 1);
  return [
    {
      texto: `Apagaste ${tiros.map((t) => t.posicion).join(", ")}. Pregunta ahora por una palabra que los compartía.`,
      foto: fotoDe(c, {
        pintar: true,
        palabra,
        flechas: tiros.map((t) => flecha(t)),
        tonos: Object.fromEntries(tiros.map((t) => [t.posicion, "mal"])),
      }),
      codigo: lineas(ANADIR),
      datos: [dentroDe(c)],
    },
  ];
}

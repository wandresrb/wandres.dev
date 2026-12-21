import { opciones, type Dato } from "./crecimiento-tipos";
import { METRO, Skiplist, type Busqueda, type Decision } from "./skiplist";
import {
  destino,
  fotoDe,
  lineas,
  lugar,
  miraDe,
  num,
  rutaEntera,
  rutaHasta,
  saltos as contar,
  trenDe,
  trenFinal,
  type Extra,
  type PasoSkip,
} from "./skiplist-foto";
import {
  listaDe,
  medirEntreTorres,
  medirNivelesPerfectos,
  medirPartir,
  medirPorNivel,
} from "./skiplist-medidas";

export const BUSCAR = [
  "función buscar(s, x):",
  "    n ← s.cabecera",
  "    para nivel desde el más alto hasta 0:",
  "        mientras n.siguiente[nivel] exista y su clave ≤ x:",
  "            n ← n.siguiente[nivel]",
  "    devolver n.clave = x",
];

const MITAD = [
  "función binaria(a, x):",
  "    lo ← 0;  hi ← n − 1",
  "    mientras lo ≤ hi:",
  "        mid ← (lo + hi) / 2",
  "        si a[mid] = x: devolver mid",
  "        si a[mid] < x: lo ← mid + 1",
  "        si a[mid] > x: hi ← mid − 1",
];

const CAMINAR = [
  "función ir_a(lista, k):",
  "    n ← lista.cabecera",
  "    repetir k veces:",
  "        n ← n.siguiente",
  "    devolver n",
];

export const SIGUE_O_BAJA = [
  { valor: "avanza", etiqueta: "Sigue por esta vía" },
  { valor: "baja", etiqueta: "Baja un nivel" },
];

export const metro = () => Skiplist.conAlturas(METRO);
const plana = () => Skiplist.conAlturas(METRO.map(([c]) => [c, 0]));

export function decir(d: Decision, x: number) {
  const aqui = `En el nivel ${d.nivel}, desde ${lugar(d.en)}`;
  if (d.accion === "avanza")
    return `${aqui}: el siguiente es ${d.siguiente}, que no se pasa de ${x}. Sigue.`;
  if (d.nivel === 0 && d.siguiente === null)
    return `${aqui}: no hay más vía y no queda nivel abajo. Se detiene.`;
  if (d.nivel === 0)
    return `${aqui}: el siguiente, ${d.siguiente}, se pasa de ${x}, y no queda nivel abajo. Se detiene.`;
  if (d.siguiente === null)
    return `${aqui}: la vía se acaba, el enlace lleva a nada. Baja.`;
  return `${aqui}: el siguiente, ${d.siguiente}, se pasa de ${x}. Baja.`;
}

export interface OpcionesViaje {
  predice?: readonly number[];
  extra?: Extra;
  datos?: readonly Dato[];
}

export function viaje(
  s: Skiplist,
  x: number,
  o: OpcionesViaje = {},
): PasoSkip[] {
  const b = s.buscar(x, {});
  const pasos: PasoSkip[] = b.decisiones.map((d, k) => {
    const saltos = b.decisiones
      .slice(0, k)
      .filter((v) => v.accion === "avanza").length;
    const pide = o.predice?.includes(k);
    return {
      texto: decir(d, x),
      foto: fotoDe(s, {
        ...o.extra,
        tren: trenDe(d),
        mira: miraDe(d),
        ruta: rutaHasta(b.decisiones, k),
      }),
      codigo: lineas(BUSCAR, d.accion === "avanza" ? [3, 4] : 2),
      datos: [
        { nombre: "buscas", valor: String(x) },
        { nombre: "nivel", valor: String(d.nivel), activa: true },
        { nombre: "saltos", valor: String(saltos) },
        ...(o.datos ?? []),
      ],
      predice: pide
        ? {
            enunciado: `el tren está en ${lugar(d.en)}, nivel ${d.nivel}. El siguiente es ${destino(d.siguiente)} y buscas ${x}. ¿Qué hace?`,
            respuesta: d.accion,
            opciones: SIGUE_O_BAJA,
            pista:
              "Si el siguiente existe y no se pasa de lo que buscas, sigue. Si no, baja.",
          }
        : undefined,
    };
  });
  pasos.push({
    texto: b.encontrada
      ? `Está: el tren quedó sobre ${x}, con ${contar(b.saltos)}.`
      : `Termina en ${lugar(b.final)}, que no es ${x}: no está. Costó ${contar(b.saltos)}.`,
    foto: fotoDe(s, {
      ...o.extra,
      tren: trenFinal(b),
      ruta: rutaEntera(b),
      paradas: { [`${lugar(b.final)}:0`]: "foco" },
    }),
    codigo: lineas(BUSCAR, 5),
    datos: [
      { nombre: "buscas", valor: String(x) },
      {
        nombre: "resultado",
        valor: b.encontrada ? "está" : "no está",
        activa: true,
      },
      { nombre: "saltos", valor: String(b.saltos) },
      ...(o.datos ?? []),
    ],
  });
  return pasos;
}

export function guionProblema(): PasoSkip[] {
  const valores = METRO.map(([c]) => c);
  const x = 40;
  const lista = plana();
  const mil = medirPartir(1_000_000);
  const pasos: PasoSkip[] = [
    {
      texto:
        "Las mismas siete claves ordenadas, guardadas de dos formas. Arriba, un array: casillas seguidas. Abajo, una lista enlazada: cada nodo solo sabe dónde está el siguiente.",
      foto: fotoDe(lista, { niveles: 1, arreglo: { lo: 0, hi: 6 } }),
      codigo: lineas(MITAD),
      datos: [
        { nombre: "buscas", valor: String(x) },
        { nombre: "lecturas en el array", valor: "0" },
      ],
    },
    {
      texto: `Quieres saber si ${x} está. En el array puedes saltar a la casilla del medio, porque su posición se calcula. Eso es la búsqueda binaria.`,
      foto: fotoDe(lista, { niveles: 1, arreglo: { lo: 0, hi: 6 } }),
      codigo: lineas(MITAD, 1),
      datos: [
        { nombre: "buscas", valor: String(x) },
        { nombre: "lecturas en el array", valor: "0" },
      ],
      predice: {
        enunciado: `¿cuántas casillas lee la búsqueda binaria para encontrar ${x} entre estas 7?`,
        respuesta: 3,
        opciones: opciones([1, 3, 5, 7]),
        pista:
          "Cada lectura descarta la mitad de lo que queda: de 7 a 3 y de 3 a 1.",
      },
    },
  ];
  let lo = 0;
  let hi = valores.length - 1;
  for (let lecturas = 1; lo <= hi; lecturas++) {
    const mid = (lo + hi) >> 1;
    const v = valores[mid]!;
    const halla = v === x;
    pasos.push({
      texto: halla
        ? `Lectura ${lecturas}: la casilla ${mid} tiene ${v}. Encontrado.`
        : `Lectura ${lecturas}: la casilla ${mid} tiene ${v}. Como ${v} ${v < x ? "es menor" : "es mayor"} que ${x}, media tabla queda descartada de un golpe.`,
      foto: fotoDe(lista, { niveles: 1, arreglo: { lo, hi, mid } }),
      codigo: lineas(MITAD, halla ? 4 : v < x ? 5 : 6),
      datos: [
        { nombre: "buscas", valor: String(x) },
        {
          nombre: "lecturas en el array",
          valor: String(lecturas),
          activa: true,
        },
      ],
    });
    if (halla) break;
    if (v < x) lo = mid + 1;
    else hi = mid - 1;
  }
  const mid = 4;
  pasos.push({
    texto:
      "Ahora la lista. Está igual de ordenada, así que probemos lo mismo: ir al medio, que es la clave 30.",
    foto: fotoDe(lista, {
      niveles: 1,
      tren: { en: null, nivel: 0 },
      paradas: { "30:0": "foco" },
    }),
    codigo: lineas(CAMINAR, 1),
    datos: [
      { nombre: "buscas", valor: "el medio" },
      { nombre: "saltos en la lista", valor: "0" },
    ],
    predice: {
      enunciado:
        "¿cuántos enlaces debes seguir desde el inicio para llegar a 30?",
      respuesta: mid,
      opciones: opciones([1, 2, 4, 7]),
      pista: "No hay cuenta que te lleve: pasas por cada nodo que hay antes.",
    },
  });
  const camino = valores.slice(0, mid);
  camino.forEach((c, k) => {
    pasos.push({
      texto:
        k === mid - 1
          ? "Por fin en el medio, y solo para mirar una clave. Saltar al medio obliga a recorrer."
          : `Salto ${k + 1}: llegas a ${c}. No puedes saltártelo, porque solo ${c} sabe dónde está el siguiente.`,
      foto: fotoDe(lista, {
        niveles: 1,
        tren: { en: c, nivel: 0 },
        ruta: camino.slice(0, k + 1).map((a, i) => ({
          nivel: 0,
          de: i === 0 ? null : camino[i - 1]!,
          a,
        })),
      }),
      codigo: lineas(CAMINAR, 3),
      datos: [
        { nombre: "buscas", valor: "el medio" },
        { nombre: "saltos en la lista", valor: String(k + 1), activa: true },
      ],
    });
  });
  pasos.push({
    texto: `Con un millón de claves se nota: ${num(mil.binaria)} lecturas como mucho en el array, contra unos ${num(mil.lista)} saltos de media en la lista. Pero el array paga al insertar, y un árbol balanceado da las dos cosas a cambio de reparar su forma tras cada cambio. ¿Y si la lista pudiera saltar?`,
    tarjetas: [
      {
        titulo: "Array ordenado",
        filas: [
          ["buscar", `${num(mil.binaria)} lecturas`],
          ["insertar en medio", "mueve medio millón de casillas"],
        ],
      },
      {
        titulo: "Lista ordenada",
        activa: true,
        filas: [
          ["buscar", `${num(mil.lista)} saltos`],
          ["insertar", "cambia 2 enlaces"],
        ],
      },
      {
        titulo: "Árbol balanceado",
        filas: [
          ["buscar", `unas ${num(mil.binaria)} lecturas`],
          ["insertar", "rota nodos para no torcerse"],
        ],
      },
    ],
    titulo: "Con 1.000.000 de claves",
    codigo: lineas(CAMINAR),
  });
  return pasos;
}

const trasToque = (alturas: readonly (readonly [number, number])[]) => {
  const s = Skiplist.conAlturas(alturas);
  return { s, b: s.buscar(60) };
};

function rutaDe(s: Skiplist, b: Busqueda, niveles = 3) {
  return fotoDe(s, { niveles, tren: trenFinal(b), ruta: rutaEntera(b) });
}

export function guionVias(): PasoSkip[] {
  const llano = METRO.map(([c]) => [c, 0] as const);
  const uno = llano.map(
    ([c]) => [c, c === 10 || c === 30 || c === 50 ? 1 : 0] as const,
  );
  const dos = uno.map(([c, h]) => [c, c === 30 ? 2 : h] as const);
  const a = trasToque(llano);
  const b = trasToque(uno);
  const c = trasToque(dos);
  const medida = medirNivelesPerfectos(1023, 10);
  const saltosEn = (v: number): Dato[] => [
    { nombre: "vas a", valor: "60" },
    { nombre: "saltos", valor: String(v), activa: true },
  ];
  const quieto = (s: Skiplist) =>
    fotoDe(s, { niveles: 3, tren: { en: null, nivel: s.nivel } });
  return [
    {
      texto: `Una línea de metro local: para en todas las estaciones. Para llegar a 60 son ${a.b.saltos} saltos, uno por estación.`,
      foto: rutaDe(a.s, a.b),
      codigo: lineas(CAMINAR, 3),
      datos: saltosEn(a.b.saltos),
    },
    {
      texto:
        "Esas tres estaciones ahora tienen dos pisos, y por arriba corre una vía nueva que no para en las demás: una línea exprés.",
      foto: fotoDe(b.s, { niveles: 3 }),
      toque: { base: llano, objetivo: uno },
      codigo: lineas(CAMINAR),
      predice: {
        enunciado:
          "añade tú una vía rápida: toca 10, 30 y 50 para subirlas un nivel.",
        respuesta: "hecho",
        pista: "Toca las tres torres marcadas.",
      },
    },
    {
      texto:
        "El tren empieza arriba. Va en la exprés hasta donde no se pasa, baja a la local y termina.",
      foto: quieto(b.s),
      codigo: lineas(BUSCAR, 1),
      datos: [{ nombre: "vas a", valor: "60" }],
      predice: {
        enunciado: "con esa vía rápida, ¿cuántos saltos hay hasta 60?",
        respuesta: b.b.saltos,
        opciones: opciones([2, 4, 5, 7]),
        pista: "Por arriba son 10, 30 y 50. Luego bajas y queda uno.",
      },
    },
    {
      texto: `${b.b.saltos} saltos en lugar de ${a.b.saltos}, y la vía rápida tiene la mitad de estaciones.`,
      foto: rutaDe(b.s, b.b),
      codigo: lineas(BUSCAR, [3, 4]),
      datos: saltosEn(b.b.saltos),
    },
    {
      texto:
        "La misma idea funciona sobre la exprés: una vía aún más rápida, que para en la mitad de sus estaciones.",
      foto: fotoDe(c.s, { niveles: 3 }),
      toque: { base: uno, objetivo: dos },
      codigo: lineas(CAMINAR),
      predice: {
        enunciado: "añade otro nivel: toca 30 para subirla una vez más.",
        respuesta: "hecho",
        pista: "Toca la torre marcada.",
      },
    },
    {
      texto: "Tres vías. El tren vuelve a empezar por la más alta.",
      foto: quieto(c.s),
      codigo: lineas(BUSCAR, 1),
      datos: [{ nombre: "vas a", valor: "60" }],
      predice: {
        enunciado: "con tres niveles, ¿cuántos saltos hay hasta 60?",
        respuesta: c.b.saltos,
        opciones: opciones([1, 3, 4, 6]),
        pista: "Uno a 30, uno a 50 y uno a 60.",
      },
    },
    {
      texto: `${c.b.saltos} saltos, menos de la mitad que al principio. Una lista ordenada con niveles así se llama skiplist: el nivel 0 tiene todas las claves, y cada nivel de arriba tiene menos y sirve de vía rápida.`,
      foto: rutaDe(c.s, c.b),
      codigo: lineas(BUSCAR, [3, 4]),
      datos: saltosEn(c.b.saltos),
    },
    {
      texto: `Con 1.023 claves y torres perfectas, cada nivel nuevo parte el viaje medio por la mitad: ${num(medida[0]!.saltos)}, ${num(medida[1]!.saltos)}, ${num(medida[2]!.saltos)}… hasta ${num(medida.at(-1)!.saltos)}. Es la búsqueda binaria, construida con enlaces en lugar de índices.`,
      titulo: "Saltos de media para buscar entre 1.023 claves",
      medida: {
        forma: "linea",
        eje: medida.map((m) => m.niveles),
        ejeNombre: "niveles de la lista",
        series: [
          {
            nombre: "saltos",
            valores: medida.map((m) => m.saltos),
            foco: true,
          },
        ],
      },
      codigo: lineas(BUSCAR),
    },
  ];
}

export function guionBuscar(): PasoSkip[] {
  const s = metro();
  const b45 = s.buscar(45);
  const filas = [...new Set(b45.decisiones.map((d) => d.nivel))].map(
    (nivel) => {
      const del = b45.decisiones.filter((d) => d.nivel === nivel);
      const ultima = del.at(-1)!;
      return [
        String(nivel),
        lugar(del[0]!.en),
        del.length > 1 ? lugar(ultima.en) : "no avanza",
        ultima.siguiente === null ? "nada" : `${ultima.siguiente} se pasa`,
        String(del.length - 1),
      ];
    },
  );
  return [
    {
      texto:
        "Se empieza arriba a la izquierda, en ini, la cabecera: un nodo vacío con un enlace por nivel. Mira hacia adelante antes de moverte.",
      foto: fotoDe(s, { tren: { en: null, nivel: s.nivel } }),
      codigo: lineas(BUSCAR, 1),
      datos: [
        { nombre: "buscas", valor: "40" },
        { nombre: "nivel", valor: String(s.nivel) },
        { nombre: "saltos", valor: "0" },
      ],
    },
    ...viaje(s, 40, { predice: [2, 3] }),
    {
      texto:
        "Otra vez, ahora con una clave que no está. Decide tú en cada estación.",
      foto: fotoDe(s, { tren: { en: null, nivel: s.nivel } }),
      codigo: lineas(BUSCAR, 1),
      datos: [
        { nombre: "buscas", valor: "45" },
        { nombre: "nivel", valor: String(s.nivel) },
        { nombre: "saltos", valor: "0" },
      ],
    },
    ...viaje(s, 45, { predice: [1, 3, 4] }),
    {
      texto: `${b45.saltos} saltos sobre 7 claves. Y fíjate dónde quedó el tren: en 40, justo antes de donde iría 45. La búsqueda ya deja hecha la mitad de insertar.`,
      foto: fotoDe(s, {
        tren: trenFinal(b45),
        ruta: rutaEntera(b45),
        paradas: { "40:0": "foco" },
      }),
      tabla: {
        columnas: ["Nivel", "Empieza en", "Avanza a", "Por qué para", "Saltos"],
        filas,
      },
      codigo: lineas(BUSCAR, 5),
    },
  ];
}

export function guionAtajos(): PasoSkip[] {
  const s = metro();
  const abajo = s.buscar(40, { desde: 0 });
  const arriba = s.buscar(40, { hasta: s.nivel });
  const bien = s.buscar(40);
  const cod = lineas(BUSCAR, 2);
  return [
    {
      texto:
        "¿Hacen falta las dos cosas, empezar arriba y bajar? Prueba quitando una. Primero: empezar en el nivel 0 y quedarse ahí.",
      foto: fotoDe(s, { tren: { en: null, nivel: 0 } }),
      codigo: cod,
      datos: [{ nombre: "buscas", valor: "40" }],
    },
    {
      texto: `Encuentra 40, pero con ${abajo.saltos} saltos: es una lista normal, y los atajos no sirvieron de nada.`,
      foto: fotoDe(s, { tren: trenFinal(abajo), ruta: rutaEntera(abajo) }),
      codigo: cod,
      datos: [
        { nombre: "resultado", valor: "está" },
        { nombre: "saltos", valor: String(abajo.saltos), activa: true },
      ],
    },
    {
      texto: "Ahora al revés: empezar arriba y no bajar nunca.",
      foto: fotoDe(s, { tren: { en: null, nivel: s.nivel } }),
      codigo: cod,
      datos: [{ nombre: "buscas", valor: "40" }],
      predice: {
        enunciado: "si el tren se queda en el nivel 2, ¿encuentra 40?",
        respuesta: "no",
        opciones: [
          { valor: "si", etiqueta: "Sí, tarde o temprano" },
          { valor: "no", etiqueta: "No, ahí no está" },
        ],
        pista: "Mira qué claves paran en el nivel 2.",
      },
    },
    {
      texto: `Se queda en ${lugar(arriba.final)} y dice que 40 no está, y es mentira. Las claves solo están todas en el nivel 0: arriba hay únicamente atajos.`,
      foto: fotoDe(s, {
        tren: trenFinal(arriba),
        ruta: rutaEntera(arriba),
        paradas: { "40:0": "mal" },
      }),
      codigo: cod,
      datos: [
        { nombre: "resultado", valor: "no está", activa: true },
        { nombre: "saltos", valor: String(arriba.saltos) },
      ],
    },
    {
      texto: `Con las dos cosas, ${bien.saltos} saltos y la respuesta correcta. Arriba se gana distancia; abajo se comprueba.`,
      foto: fotoDe(s, {
        tren: trenFinal(bien),
        ruta: rutaEntera(bien),
        paradas: { "40:0": "foco" },
      }),
      codigo: lineas(BUSCAR, [2, 3, 4]),
      datos: [
        { nombre: "resultado", valor: "está", activa: true },
        { nombre: "saltos", valor: String(bien.saltos) },
      ],
    },
  ];
}

export function guionEficiente(): PasoSkip[] {
  const SEMILLA = 7;
  const s = listaDe(32, SEMILLA);
  const x = 25;
  const b = s.buscar(x);
  const entre = medirEntreTorres(1024, SEMILLA, 1);
  const med = medirPorNivel(1024, 500, SEMILLA);
  const niveles = [...new Set(b.decisiones.map((d) => d.nivel))];
  const pasos: PasoSkip[] = [
    {
      texto:
        "32 claves reales, dibujadas como puntos. ¿Por qué se llega en pocos saltos? Porque en cada nivel pasan solo dos cosas: avanzar unas veces y bajar una.",
      foto: fotoDe(s, { denso: true, tren: { en: null, nivel: s.nivel } }),
      codigo: lineas(BUSCAR, 2),
      datos: [
        { nombre: "buscas", valor: String(x) },
        { nombre: "nivel", valor: String(s.nivel) },
        { nombre: "saltos aquí", valor: "0" },
      ],
    },
    {
      texto: `Hay ${num(Math.round(entre * 100) / 100)} de media, medido con 1.024 claves: como cada nivel tiene la mitad que el de abajo, entre dos estaciones de arriba queda más o menos una de abajo.`,
      foto: fotoDe(s, { denso: true, tren: { en: null, nivel: s.nivel } }),
      codigo: lineas(BUSCAR, 2),
      predice: {
        enunciado:
          "cada nivel tiene la mitad de torres que el de abajo. Entre dos estaciones seguidas de un nivel, ¿cuántas más tiene el nivel de abajo?",
        respuesta: 1,
        opciones: opciones([1, 2, 4, 8]),
        pista: "Si arriba para una de cada dos, ¿cuántas se salta?",
      },
    },
  ];
  let k = 0;
  let total = 0;
  for (const nivel of niveles) {
    const aqui = b.decisiones.filter((d) => d.nivel === nivel);
    k += aqui.length;
    const saltos = aqui.length - 1;
    total += saltos;
    const ultimo = aqui.at(-1)!;
    pasos.push({
      texto:
        saltos === 0
          ? `Nivel ${nivel}: 0 saltos. El siguiente ya se pasaba, así que solo baja.`
          : `Nivel ${nivel}: ${saltos} ${saltos === 1 ? "salto" : "saltos"} y ${nivel === 0 ? "se detiene" : "baja"}. Al bajar ya está cerca: el nivel de arriba lo dejó justo antes de pasarse.`,
      foto: fotoDe(s, {
        denso: true,
        niveles: s.nivel + 1,
        tren: trenDe(ultimo),
        ruta: rutaHasta(b.decisiones, k - 1),
      }),
      codigo: lineas(BUSCAR, [3, 4]),
      datos: [
        { nombre: "buscas", valor: String(x) },
        { nombre: "nivel", valor: String(nivel) },
        { nombre: "saltos aquí", valor: String(saltos), activa: true },
        { nombre: "total", valor: String(total) },
      ],
    });
  }
  pasos.push({
    texto: `Con 1.024 claves y 500 búsquedas, cada nivel cuesta alrededor de un salto y hay ${med.niveles} niveles: ${num(Math.round(med.total * 10) / 10)} saltos de media. Unos pocos pasos por nivel, y log₂ n niveles, el número de veces que puedes partir n por la mitad: eso es O(log n).`,
    titulo: "Saltos de media en cada nivel, 1.024 claves",
    filas: med.porNivel
      .map((v, k) => ({
        nombre: `nivel ${k}`,
        valor: v,
        rotulo: num(Math.round(v * 100) / 100),
      }))
      .reverse(),
    codigo: lineas(BUSCAR),
  });
  return pasos;
}

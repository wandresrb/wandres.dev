import {
  Maquina,
  azar,
  buscar,
  contar,
  generador,
  type Caso,
} from "./sin-bloqueo";
import { aba, bandera, contador, veredictoAba } from "./sin-bloqueo-casos";
import type { Malla, PasoCas, Veredicto } from "./sin-bloqueo-foto";
import { guion, reto } from "./sin-bloqueo-guiones";

const mil = (v: number) => v.toLocaleString("es");

const lineas = (caso: Caso, i: number) =>
  caso.programas[i]!.codigo.map((texto) => ({ texto }));

export function guionProgreso(): PasoCas[] {
  const caso = contador("cas");
  return [
    {
      texto:
        "Con candado, B se quedó esperando a alguien que duerme. Con CAS, B terminó sin esperar a nadie. Eso se llama sin bloqueo (lock-free): el sistema como un todo siempre avanza, aunque un hilo concreto pueda repetir varias veces.",
      predice: reto(
        "un hilo se puede detener en cualquier momento. Déjalo dormido: dale un turno a A y no le des más. Prueba con candado y con CAS, y lleva a B tan lejos como puedas.",
        "Falta el otro modo: cambia el interruptor.",
      ),
      juego: {
        rotulo: "Coordinación",
        modos: [
          {
            id: "candado",
            etiqueta: "Candado",
            caso: () => contador("candado"),
            meta: (m) => m.mem.celdas["candado"] === 1 && !m.puede(1),
          },
          {
            id: "cas",
            etiqueta: "CAS",
            caso: () => contador("cas"),
            meta: (m) => m.hilos[1]!.fin && !m.hilos[0]!.fin,
          },
        ],
      },
      codigo: lineas(caso, 1),
    },
  ];
}

export function fallosConAvance(caso: Caso) {
  let fallos = 0;
  let conAvance = 0;
  let total = 0;
  const ir = (m: Maquina) => {
    const vivos = m.vivos();
    if (!vivos.length) total++;
    for (const i of vivos) {
      const ajenos = m.hilos[1 - i]!.exitos;
      const leido = m.leidoEn[i] ?? 0;
      const n = m.copia();
      n.paso(i);
      if (n.ultimo?.cas === false) {
        fallos++;
        if (ajenos > leido) conAvance++;
      }
      ir(n);
    }
  };
  ir(new Maquina(caso));
  return { total, fallos, conAvance };
}

const ESCALA = {
  columnas: ["Garantía", "Qué promete"],
  filas: [
    [
      "con bloqueo",
      "si el dueño del candado se para, los demás pueden pararse",
    ],
    [
      "sin bloqueo (lock-free)",
      "siempre, algún hilo avanza; uno concreto podría repetir mucho",
    ],
    [
      "sin espera (wait-free)",
      "cada hilo termina en un número acotado de pasos",
    ],
  ],
};

export function guionGarantias(): PasoCas[] {
  const caso = contador("cas", { vecesA: 2, vecesB: 2 });
  const r = fallosConAvance(caso);
  return [
    {
      texto:
        "Hay una escala de garantías, y conviene no mezclarlas. Treiber está en el medio.",
      tabla: ESCALA,
      codigo: lineas(caso, 0),
    },
    {
      texto: `¿Por qué se puede afirmar? Un CAS solo falla si otro CAS tuvo éxito. El modelo lo comprobó en las ${r.total} intercalaciones de dos hilos que incrementan dos veces: cada fallo sigue a un avance ajeno.`,
      titulo: `En las ${mil(r.total)} intercalaciones`,
      filas: [
        { nombre: "CAS fallidos", valor: r.fallos },
        { nombre: "tras un éxito ajeno", valor: r.conAvance, foco: true },
      ],
      codigo: lineas(caso, 0),
    },
    {
      texto:
        "Cada fallo significa que alguien avanzó, así que el sistema no se detiene. Un hilo concreto podría, con muy mala suerte, perder siempre: por eso no es sin espera. Y esto es una propiedad de progreso, no de velocidad. Nada dice que sea más rápido.",
      tabla: ESCALA,
      codigo: lineas(caso, 0),
    },
  ];
}

export function guionOrden(): PasoCas[] {
  const caso = bandera("relajado");
  return [
    {
      texto:
        "A deja un dato y levanta una bandera para avisar. B espera la bandera y lee el dato. En ese orden no puede fallar, ¿verdad? Pero el procesador y el compilador pueden reordenar escrituras si eso no cambia el resultado para un hilo solo.",
      foto: undefined,
      juego: {
        rotulo: "Orden de memoria",
        modos: [
          {
            id: "relajado",
            etiqueta: "Sin orden",
            caso: () => bandera("relajado"),
            meta: (m) => m.hilos[1]!.regs["x"] === 0,
          },
          {
            id: "release",
            etiqueta: "Release y Acquire",
            caso: () => bandera("release"),
            meta: (m) => m.terminado(),
          },
        ],
      },
      predice: reto(
        "sin orden, la bandera puede adelantarse. Haz que B vea la bandera y lea 0. Luego repite con Release y Acquire.",
        "Falta el otro modo: cambia el interruptor.",
      ),
      codigo: lineas(caso, 0),
    },
    {
      texto:
        "Por eso las operaciones atómicas llevan un orden. En Rust: Release al publicar, Acquire al leer, y AcqRel en un CAS, que hace las dos cosas.",
      tarjetas: [
        {
          titulo: "Release",
          filas: [
            ["al", "publicar"],
            ["garantiza", "lo de antes ya se ve"],
          ],
        },
        {
          titulo: "Acquire",
          filas: [
            ["al", "leer"],
            ["garantiza", "ves lo publicado"],
          ],
        },
        {
          titulo: "AcqRel",
          filas: [
            ["en", "un CAS"],
            ["hace", "las dos cosas"],
          ],
        },
      ],
      codigo: [
        { texto: "cabeza.load(Acquire)" },
        { texto: "cabeza.compare_exchange(c, n, AcqRel, ..)", activa: true },
      ],
    },
    {
      texto:
        "Es lo que usarás en la práctica: el compare_exchange que publica el nodo lleva AcqRel, y la lectura de la cabeza, Acquire. Así, quien ve el puntero ve también el valor y el siguiente.",
      tarjetas: [
        {
          titulo: "Quien publica",
          filas: [
            ["escribe", "valor y siguiente"],
            ["luego", "CAS con AcqRel"],
          ],
          activa: true,
        },
        {
          titulo: "Quien lee",
          filas: [
            ["lee", "cabeza con Acquire"],
            ["ve", "nodo completo"],
          ],
        },
      ],
      codigo: [
        { texto: "n.siguiente ← c" },
        { texto: "compare_exchange(c, n, AcqRel, ..)", activa: true },
      ],
    },
  ];
}

export function guionAba(): PasoCas[] {
  return guion(
    aba("nada"),
    "Una trampa sutil. La pila tiene tres nodos y A quiere sacar el de arriba. Cada nodo se conoce por su dirección: @100, @200, @300.",
    [
      { hilo: "A", texto: "A lee la cabeza: @100." },
      {
        hilo: "A",
        texto: "A lee el siguiente: @200. Se detiene justo antes del CAS.",
      },
      {
        hilo: "B",
        veces: 4,
        texto: "Mientras A duerme, B saca 1 y libera @100.",
      },
      { hilo: "B", veces: 4, texto: "B saca 2 y libera @200." },
      {
        hilo: "B",
        texto:
          "B pide memoria para 9. El asignador le da una dirección ya usada: @100.",
      },
      {
        hilo: "B",
        veces: 3,
        texto:
          "B publica el nodo. La cabeza vuelve a ser @100, pero la pila es otra: 9 → 3.",
      },
      {
        pregunta: {
          enunciado:
            "A despierta. Esperaba @100 y la cabeza es @100. ¿Qué hace su CAS?",
          respuesta: "acierta",
          opciones: [
            { valor: "acierta", etiqueta: "Acierta" },
            { valor: "falla", etiqueta: "Falla" },
          ],
          pista: "CAS compara el número de la dirección y nada más.",
        },
      },
      {
        hilo: "A",
        texto:
          "Acierta, y pone la cabeza en @200, un nodo que ya salió. CAS compara el valor, no la historia.",
      },
      {
        hilo: "A",
        texto:
          "La pila apunta a memoria liberada. Mira la historia de la cabeza: volvió al mismo valor y por eso nadie lo notó. Vale X, luego otra cosa, luego X: es el problema ABA.",
      },
    ],
  );
}

export function guionEtiqueta(): PasoCas[] {
  const pasos = guion(
    aba("version"),
    "Un arreglo: la cabeza lleva un contador al lado, una etiqueta, y cada cambio lo incrementa. La misma historia, con la cabeza en (@100, 7).",
    [
      { hilo: "A", texto: "A lee (@100, 7)." },
      { hilo: "A", texto: "A lee el siguiente y se detiene." },
      { hilo: "B", veces: 4, texto: "B saca 1: la cabeza pasa a (@200, 8)." },
      { hilo: "B", veces: 4, texto: "B saca 2: (@300, 9)." },
      {
        hilo: "B",
        veces: 4,
        texto:
          "B mete 9 en @100: (@100, 10). La dirección volvió; la etiqueta, no.",
      },
      {
        pregunta: {
          enunciado: "A esperaba (@100, 7) y hay (@100, 10). ¿Qué hace su CAS?",
          respuesta: "falla",
          opciones: [
            { valor: "acierta", etiqueta: "Acierta" },
            { valor: "falla", etiqueta: "Falla" },
          ],
          pista: "Ahora el CAS compara las dos cosas.",
        },
      },
      {
        hilo: "A",
        texto: "Falla: 7 ≠ 10. A vuelve a leer con los datos frescos.",
      },
      { hilo: "A", veces: 4, texto: "A saca 9. La pila queda sana: solo 3." },
    ],
  );
  return [
    ...pasos,
    {
      texto:
        "Hace falta un CAS que compare dos palabras a la vez, o empaquetar la etiqueta dentro del propio puntero.",
      codigo: [
        { texto: "cabeza = (puntero, versión)" },
        { texto: "A lee (@100, 7)" },
        { texto: "B: (@200, 8), (@300, 9), (@100, 10)" },
        { texto: "A: CAS((@100, 7) → ...) falla: 7 ≠ 10", activa: true },
      ],
      foto: pasos.at(-1)!.foto,
    },
  ];
}

export function guionReclamar(): PasoCas[] {
  const caso = aba("nada");
  return [
    {
      texto:
        "La otra salida ataca la raíz: un nodo sacado no se libera de inmediato. Se aparta y se libera cuando ya nadie pudo verlo, así nadie reutiliza una dirección que alguien esté mirando. Es la reclamación por épocas de crossbeam; los hazard pointers hacen algo parecido.",
      predice: reto(
        "provoca el ABA sin remedio. Después intenta lo mismo con la etiqueta y apartando: el CAS de A debe fallar.",
        "Falta un modo: cambia el interruptor y repite el cruce.",
      ),
      juego: {
        rotulo: "Remedio",
        modos: [
          {
            id: "nada",
            etiqueta: "Ninguno",
            caso: () => aba("nada"),
            meta: (m) => m.terminado() && veredictoAba(m) === "rota",
          },
          {
            id: "version",
            etiqueta: "Etiqueta",
            caso: () => aba("version"),
            meta: (m) => m.hilos[1]!.fin && m.hilos[0]!.fallos > 0,
          },
          {
            id: "apartar",
            etiqueta: "Apartar",
            caso: () => aba("apartar"),
            meta: (m) => m.hilos[1]!.fin && m.hilos[0]!.fallos > 0,
          },
        ],
      },
      codigo: lineas(caso, 0),
    },
    {
      texto:
        "Queda otra pregunta: ¿cuándo se libera un nodo sacado? Otro hilo puede estar leyendo c.siguiente de ese nodo. En lenguajes con recolector de basura, la parte del lenguaje que libera la memoria que ya nadie usa, lo resuelve él. En Rust o C++ es la parte más difícil.",
      codigo: lineas(caso, 0),
    },
  ];
}

const NOMBRES: Record<Veredicto, string> = {
  bien: "dan bien",
  falla: "fallan",
  liberada: "leen memoria liberada",
};

const CUADROS = 400;

function malla(
  titulo: string,
  caso: Caso,
  juzgar: (m: Maquina) => Veredicto,
): Malla {
  const { conteo } = contar(caso, juzgar);
  const pares = (Object.entries(conteo) as [Veredicto, number][]).sort(
    (a, b) => b[1] - a[1],
  );
  const total = pares.reduce((t, [, n]) => t + n, 0);
  const escala = Math.max(1, Math.ceil(total / CUADROS));
  const marcas = pares.flatMap(([v, n]) =>
    Array.from<Veredicto>({ length: Math.max(1, Math.round(n / escala)) }).fill(
      v,
    ),
  );
  const dado = generador(5);
  for (let k = marcas.length - 1; k > 0; k--) {
    const j = Math.floor(dado() * (k + 1));
    [marcas[k], marcas[j]] = [marcas[j]!, marcas[k]!];
  }
  return {
    titulo,
    total,
    escala,
    marcas,
    conteo: pares.map(([veredicto, n]) => ({
      veredicto,
      n,
      nombre: NOMBRES[veredicto],
    })),
    ejemplo: buscar(
      caso,
      (m) => m.vivos().length === 0 && juzgar(m) === "falla",
    ),
  };
}

const juzgaContador = (m: Maquina): Veredicto =>
  m.mem.celdas["c"] === 2 ? "bien" : "falla";

const juzgaAba = (m: Maquina): Veredicto => {
  const v = veredictoAba(m);
  return v === "rota" ? "falla" : v === "liberada" ? "liberada" : "bien";
};

export function guionProbar(): PasoCas[] {
  const suelto = contador("suelto");
  const conCas = contador("cas");
  const pila = aba("nada");
  const m1 = malla("Dos incrementos sin coordinar", suelto, juzgaContador);
  const m2 = malla("Dos incrementos con CAS", conCas, juzgaContador);
  const m3: Malla = {
    ...malla("El pop de A contra pop, pop y push de B", pila, juzgaAba),
    probar: (semilla) => ({
      pruebas: 100,
      halladas: azar(pila, veredictoAba, 100, semilla).conteo["rota"] ?? 0,
    }),
  };
  const rotas = m3.conteo.find((c) => c.veredicto === "falla")?.n ?? 0;
  const codigo = [
    { texto: "para cada reparto de turnos:", activa: true },
    { texto: "  ejecutar y juzgar el final" },
  ];
  return [
    {
      texto:
        "El modelo puede hacer lo que tú hiciste a mano, pero con todos los repartos de turnos posibles. Cada marca es una intercalación.",
      predice: {
        enunciado: `Dos hilos, tres pasos cada uno, ${m1.total} repartos posibles. ¿Cuántos dan 2?`,
        respuesta: m1.conteo.find((c) => c.veredicto === "bien")!.n,
        opciones: [2, 10, 18].map((v) => ({ valor: v, etiqueta: String(v) })),
        pista:
          "Para dar 2, un hilo tiene que escribir antes de que el otro lea.",
      },
      malla: m1,
      codigo,
    },
    {
      texto: `Solo los dos que corren uno detrás del otro. En tu máquina casi siempre pasa eso, porque un hilo suele correr muchos pasos seguidos: por eso el error se esconde. Un fallo posible: ${m1.ejemplo}.`,
      malla: m1,
      codigo,
    },
    {
      texto:
        "Con CAS, las mismas dos sumas: ninguna intercalación falla. Esto ya no es una esperanza, es una cuenta.",
      malla: m2,
      codigo,
    },
    {
      texto: "Da el paso y compruébalo.",
      predice: {
        enunciado: `Ahora el ABA: ${mil(m3.total)} repartos. ¿Cuántos rompen la pila?`,
        respuesta: rotas,
        opciones: [rotas, 2000, 100000].map((v) => ({
          valor: v,
          etiqueta: mil(v),
        })),
        pista:
          "Tiene que cruzarse justo: A para antes del CAS y B hace todo mientras tanto.",
      },
      malla: m3,
      codigo,
    },
    {
      texto: `Solo ${rotas}. Cada marca son ${mil(m3.escala)} repartos, y esa marca está agrandada para que se vea. Prueba al azar, como haría un test: lo normal es que no encuentre nada. Una prueba que pasa no demuestra nada.`,
      malla: m3,
      codigo,
    },
    {
      texto:
        "Por eso se usan herramientas como loom, que explora los intercalados posibles en lugar de esperar a que salgan. Mira también el otro color: leer memoria liberada es mucho más frecuente, y la etiqueta sola no lo evita.",
      malla: m3,
      codigo,
    },
  ];
}

import { Cinta, type FotoCeldas, type PasoCeldas } from "./cpp-celdas";
import { opciones } from "./cpp-mesa";
import {
  entrega,
  just,
  justError,
  justStopped,
  syncWait,
  luego,
  uponError,
  uponStopped,
  Lanza,
  type Final,
  type Sender,
} from "./cpp-senders";
import { Grabador } from "./cpp-traza";

export type Canal = Final["canal"];

export interface Etapa {
  texto: string;
  actua: Canal;
}

const RIELES: readonly [Canal, string][] = [
  ["valor", "set_value"],
  ["error", "set_error"],
  ["parada", "set_stopped"],
];

const espia = (s: Sender, ve: (f: Final) => void): Sender => ({
  conectar: (r) =>
    s.conectar({
      valor(v) {
        ve({ canal: "valor", v });
        r.valor(v);
      },
      error(e) {
        ve({ canal: "error", e });
        r.error(e);
      },
      parada() {
        ve({ canal: "parada" });
        r.parada();
      },
    }),
});

function pintar(c: Cinta, etapas: readonly Etapa[], k: number, f: Final) {
  for (const [canal, titulo] of RIELES) {
    c.tira(
      canal,
      titulo,
      etapas.map((e) => (e.actua === canal ? e.texto : "→")),
      false,
    );
    c.pintar(canal, "base");
    if (canal === f.canal) {
      c.marca(canal, f.canal === "valor" ? `${f.v}` : f.canal, k);
      c.enfocar(canal, k);
    }
  }
}

function canales(): PasoCeldas[] {
  const c = new Cinta();
  const g = new Grabador<FotoCeldas>(() => c.foto());
  const codigo = [
    "ex::set_value(r, valores...);   // terminó bien, como un return",
    "ex::set_error(r, e);            // falló, como un throw",
    "ex::set_stopped(r);             // se canceló",
  ];
  const etapas: Etapa[] = [
    { texto: "just", actua: "valor" },
    { texto: "just_error", actua: "error" },
    { texto: "just_stopped", actua: "parada" },
  ];
  g.paso(
    0,
    () => pintar(c, etapas, 0, { canal: "valor", v: 21 }),
    "Una operación asíncrona termina exactamente una vez, y de una de tres maneras: éxito, fallo o cancelación. **Es un modelo de P2300, sin compilar.** `set_value` se parece a un `return`.",
  );
  g.paso(
    1,
    () => pintar(c, etapas, 1, { canal: "error", e: "e" }),
    "`set_error` se parece a un `throw`.",
  );
  g.pregunta(2, {
    pregunta: "Cancelas una descarga. ¿Algo falló?",
    opciones: opciones([
      ["no", "No: es la respuesta correcta a una petición de parar"],
      ["si", "Sí: es un error más"],
    ]),
    respuesta: () => "no",
    pista: "Una función normal no tiene equivalente.",
    acierto:
      "Con excepciones o con `expected`, cancelar se disfraza de error, y cada nivel debe saber que no se registra ni se reintenta.",
  });
  g.paso(
    2,
    () => pintar(c, etapas, 2, { canal: "parada" }),
    "`set_stopped` tiene su propio canal. Por eso **errores y excepciones** dijo que esta clase pondría un canal para cada final.",
  );
  g.pregunta(0, {
    pregunta: "¿Cuántas de esas funciones puede llamar una operación?",
    opciones: opciones([
      ["una", "Una y solo una, una sola vez"],
      ["varias", "Las que hagan falta"],
    ]),
    respuesta: () => "una",
    pista: "Termina exactamente una vez.",
    acierto:
      "Sin esa regla, un receptor tendría que defenderse de dos llamadas o de ninguna.",
  });
  g.paso(0, () => {}, "Es un contrato con quien recibe.");
  return g.pasos.map((p) => ({ ...p, codigo }));
}

const CODIGO_ERROR = [
  "ex::sender auto s =",
  "      ex::just(ruta)",
  "    | ex::then(leer)        // si lanza, sigue por el canal de error",
  "    | ex::then(consultar)   // no corre si hubo error",
  "    | ex::then(prepara)     // tampoco",
  "    | ex::upon_error([](std::exception_ptr) { return respuesta_500(); });",
];

const ETAPAS_ERROR: Etapa[] = [
  { texto: "just", actua: "valor" },
  { texto: "leer", actua: "valor" },
  { texto: "consultar", actua: "valor" },
  { texto: "prepara", actua: "valor" },
  { texto: "upon_error", actua: "error" },
];

const SIN_DISCO = "sin disco";

function error(): PasoCeldas[] {
  const c = new Cinta();
  const g = new Grabador<FotoCeldas>(() => c.foto());
  const vistos: Final[] = [];
  const ve = (s: Sender) => espia(s, (f) => vistos.push(f));
  const mismo = (x: number) => x;
  syncWait(
    ve(
      uponError(
        ve(
          luego(
            ve(
              luego(
                ve(
                  luego(ve(just(1)), () => {
                    throw new Lanza(SIN_DISCO);
                  }),
                ),
                mismo,
              ),
            ),
            mismo,
          ),
        ),
        () => -1,
      ),
    ),
  );
  g.paso(
    2,
    () => pintar(c, ETAPAS_ERROR, 0, vistos[0]!),
    "La regla de `then` es breve: actúa sobre los valores, y deja pasar el resto. El código del principio deja de tener un `if` por paso. **Modelo de P2300, sin compilar.**",
  );
  g.pregunta(2, {
    pregunta: "`leer` lanza. ¿Corre `consultar`?",
    opciones: opciones([
      ["no", "No: el error sigue por su canal"],
      ["si", "Sí, con un valor por defecto"],
    ]),
    respuesta: () => "no",
    pista: "Si tu función lanza, el error se entrega por `set_error`.",
    acierto: "`then` no llama a tu función si llega un error.",
  });
  g.paso(
    2,
    () => pintar(c, ETAPAS_ERROR, 1, vistos[1]!),
    "La excepción cambia de riel.",
  );
  g.paso(
    3,
    () => pintar(c, ETAPAS_ERROR, 2, vistos[2]!),
    "`consultar` no corre.",
  );
  g.paso(4, () => pintar(c, ETAPAS_ERROR, 3, vistos[3]!), "`prepara` tampoco.");
  g.paso(
    5,
    () => {
      pintar(c, ETAPAS_ERROR, 4, vistos[4]!);
      c.salida = ["valor -1"];
    },
    "`upon_error` hace lo contrario de `then`: solo actúa si llegó un error, y puede convertirlo en valor. Si recuerdas `and_then` y `or_else`, es la misma tubería, con un tercer canal y pasos que pueden terminar en otro hilo.",
  );
  return g.pasos.map((p) => ({ ...p, codigo: CODIGO_ERROR }));
}

const ETAPAS_PARADA: Etapa[] = [
  { texto: "op", actua: "parada" },
  { texto: "then(f)", actua: "valor" },
  { texto: "upon_error", actua: "error" },
  { texto: "sync_wait", actua: "parada" },
];

function parada(): PasoCeldas[] {
  const c = new Cinta();
  const g = new Grabador<FotoCeldas>(() => c.foto());
  const codigo = [
    "ex::sender auto s = op_cancelada",
    "    | ex::then(f)",
    "    | ex::upon_error([](auto) { return -1; });",
    "auto r = std::this_thread::sync_wait(std::move(s));",
  ];
  const fin = syncWait(
    uponError(
      luego(justStopped(), (x) => x),
      () => -1,
    ),
  );
  const f: Final = { canal: "parada" };
  g.paso(
    0,
    () => pintar(c, ETAPAS_PARADA, 0, f),
    "Alguien pidió parar, y la operación termina con `set_stopped()`. **Modelo de P2300, sin compilar.**",
  );
  g.pregunta(2, {
    pregunta: "¿Recoge `upon_error` la parada?",
    opciones: opciones([
      ["no", "No: la parada tiene su propio canal"],
      ["si", "Sí, como cualquier error"],
    ]),
    respuesta: () => (fin.canal === "parada" ? "no" : "si"),
    pista: "Cancelar no es fallar.",
    acierto: "Para ese canal está `upon_stopped`.",
  });
  g.paso(1, () => pintar(c, ETAPAS_PARADA, 1, f), "`then` no la toca.");
  g.paso(2, () => pintar(c, ETAPAS_PARADA, 2, f), "`upon_error` tampoco.");
  g.pregunta(3, {
    pregunta: "¿Qué hace `sync_wait` con una parada?",
    opciones: opciones([
      ["vacio", "Devuelve un `optional` vacío"],
      ["lanza", "Lanza una excepción"],
    ]),
    respuesta: () => (entrega(fin) === "optional vacío" ? "vacio" : "lanza"),
    pista: "No hay valor, y tampoco hubo un fallo.",
    acierto:
      "Con un valor, da un `optional` con una `tuple`, de ahí `.value()` y `auto [r]`. Con un error, lanza.",
  });
  g.paso(
    3,
    () => {
      pintar(c, ETAPAS_PARADA, 3, f);
      c.salida = ["parada"];
    },
    "El tipo de esa `tuple` se debe conocer al compilar: el borrador exige que el sender tenga una sola forma de entregar valores.",
  );
  return g.pasos.map((p) => ({ ...p, codigo }));
}

export const CAPITULOS_CANALES = { canales, error, parada } as const;
export type CapituloCanales = keyof typeof CAPITULOS_CANALES;

export type Inicio = "bien" | "lanza" | "parada";
export type Cierre = "nada" | "upon_error" | "upon_stopped";

export function probarCanal(inicio: Inicio, cierre: Cierre) {
  const c = new Cinta();
  const g = new Grabador<FotoCeldas>(() => c.foto());
  const base: Sender =
    inicio === "bien"
      ? just(2)
      : inicio === "lanza"
        ? justError(SIN_DISCO)
        : justStopped();
  const conLuego = luego(base, (x) => x * 2);
  const final =
    cierre === "upon_error"
      ? uponError(conLuego, () => -1)
      : cierre === "upon_stopped"
        ? uponStopped(conLuego, () => 0)
        : conLuego;
  const fin = syncWait(final);
  const etapas: Etapa[] = [
    {
      texto: "leer",
      actua:
        inicio === "bien" ? "valor" : inicio === "lanza" ? "error" : "parada",
    },
    { texto: "then", actua: "valor" },
    ...(cierre === "nada"
      ? []
      : [
          {
            texto: cierre,
            actua:
              cierre === "upon_error"
                ? ("error" as const)
                : ("parada" as const),
          },
        ]),
  ];
  const logros = new Set<string>();
  if (cierre === "upon_error" && inicio === "lanza") logros.add("recoge");
  if (fin.canal === "parada") logros.add("vacio");
  if (fin.canal === "error") logros.add("lanza");
  g.paso(
    0,
    () => {
      pintar(c, etapas, etapas.length - 1, fin);
      c.salida = [`sync_wait: ${entrega(fin)}`];
    },
    fin.canal === "valor"
      ? "Salió por el canal de valor."
      : fin.canal === "error"
        ? "Nadie recogió el error."
        : "La parada llegó hasta el final.",
  );
  return {
    pasos: g.pasos.map((p) => ({
      ...p,
      codigo: [
        `leer ${inicio}`,
        "| then(dobla)",
        ...(cierre === "nada" ? [] : [`| ${cierre}(...)`]),
      ],
    })),
    logros,
  };
}

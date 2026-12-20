/** @jsxImportSource @solidjs/web */
import { For, Show, createSignal, flush } from "solid-js";
import {
  INCREMENTOS,
  PUSHES,
  balance,
  cifra,
  conSigno,
  leerBits,
  primerRojo,
  saldoArray,
  saldoCaso,
  saldoContador,
  saldoCuota,
  saldoPila,
  type Asiento,
  type Bits,
  type Crecer,
  type MedidaFi,
  type Operacion,
  type PasoSaldo,
} from "@lib/study/escenas/potencial";
import { BOTON, DISCRETO, Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";
import {
  ALTO_FILA,
  ALTO_LIBRO,
  FilaCeldas,
  Libro,
  celdasDe,
} from "./potencial-partes";
import { Selector } from "./rec-partes";

export type Capitulo =
  | "contador"
  | "empieza"
  | "credito"
  | "pila"
  | "array"
  | "candidatos"
  | "cuota"
  | "de-uno";

const TOPE = 16;

const METER: Operacion = { tipo: "meter" };
const sacar = (k: number): Operacion => ({ tipo: "sacar", k });

const INICIAL: Record<Capitulo, readonly Operacion[]> = {
  contador: INCREMENTOS(8),
  empieza: INCREMENTOS(3),
  credito: INCREMENTOS(3),
  pila: [METER, METER, METER, METER, sacar(3), METER, METER, sacar(9)],
  array: PUSHES(9),
  candidatos: PUSHES(9),
  cuota: PUSHES(9),
  "de-uno": PUSHES(9),
};

const incrementar = {
  nombre: "Incrementar",
  ops: INCREMENTOS(1),
};
const pushes = [
  { nombre: "Push", ops: PUSHES(1) },
  { nombre: "Push × 4", ops: PUSHES(4) },
];

const BOTONES: Record<
  Capitulo,
  readonly { nombre: string; ops: readonly Operacion[] }[]
> = {
  contador: [incrementar],
  empieza: [incrementar],
  credito: [incrementar],
  pila: [
    { nombre: "Meter", ops: [METER] },
    { nombre: "Sacar 1", ops: [sacar(1)] },
    { nombre: "Sacar 3", ops: [sacar(3)] },
    { nombre: "Sacar 9", ops: [sacar(9)] },
  ],
  array: pushes,
  candidatos: pushes,
  cuota: pushes,
  "de-uno": pushes,
};

const CANDIDATOS: readonly { id: MedidaFi; nombre: string }[] = [
  { id: "n-c", nombre: "Φ = n − c" },
  { id: "c-n", nombre: "Φ = c − n" },
  { id: "2n-c", nombre: "Φ = 2n − c" },
];

const CUOTAS = ["1", "2", "3", "4", "5", "6"].map((id) => ({
  id,
  nombre: id,
}));

const NOTAS: Record<Capitulo, string> = {
  contador: "Cada flecha de oro aterriza en la línea punteada: el amortizado.",
  empieza: "La primera barra de abajo es Φ(inicial): ahorros que nadie pagó.",
  credito: "Todo lo que baja de la línea gruesa es saldo negativo.",
  pila: "Cada moneda es un valor guardado: paga su propia salida.",
  array: "Arriba, las casillas del array. Φ sube al llenarse y cae al copiar.",
  candidatos: "Mira el saldo y el amortizado: un potencial necesita los dos.",
  cuota: "La línea punteada es la cuota. Busca la más baja que no cae en rojo.",
  "de-uno": "Sube la cuota cuanto quieras: las copias crecen más rápido.",
};

const COMENTARIO: Partial<Record<Capitulo, string>> = {
  contador: "# Φ = número de bits en 1",
  empieza: "# Φ = número de bits en 1",
  credito: "# Φ = −(número de bits en 1)",
  pila: "# Φ = tamaño de la pila",
  array: "# Φ = 2n − c",
  cuota: "# saldo ← saldo + cuota − costo real",
  "de-uno": "# saldo ← saldo + cuota − costo real",
};

const FORMULA = "# amortizado = real + Φ(después) − Φ(antes)";

const CODIGO_CONTADOR = [
  { texto: "función incrementar(bits):" },
  { texto: "    i ← 0", clave: "incrementar" },
  { texto: "    mientras bits[i] = 1:", clave: "incrementar" },
  { texto: "        bits[i] ← 0", clave: "incrementar" },
  { texto: "        i ← i + 1", clave: "incrementar" },
  { texto: "    bits[i] ← 1", clave: "incrementar" },
];

const CODIGO_PILA = [
  { texto: "función meter(p, v):" },
  { texto: "    poner v en el tope de p", clave: "meter" },
  { texto: "función sacar_varios(p, k):" },
  { texto: "    repetir min(k, tamaño(p)) veces:", clave: "sacar" },
  { texto: "        quitar el tope de p", clave: "sacar" },
];

const codigoArray = (crecer: Crecer) => [
  { texto: "función push(a, v):" },
  { texto: "    si a.n = a.c:", clave: "copia" },
  {
    texto:
      crecer === "duplicar"
        ? "        a.c ← máximo(1, 2 × a.c)"
        : "        a.c ← a.c + 1",
    clave: "copia",
  },
  { texto: "        reservar a.c y copiar a.n valores", clave: "copia" },
  { texto: "    a[a.n] ← v", clave: "push" },
  { texto: "    a.n ← a.n + 1", clave: "push" },
];

const corto = (a: Asiento) =>
  a.op.tipo === "incrementar"
    ? "+1"
    : a.op.tipo === "sacar"
      ? `sacar ${a.op.k}`
      : a.op.tipo;

export default function EscenaSaldo(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  const [ops, setOps] = createSignal<readonly Operacion[]>(INICIAL[c]);
  const [desde, setDesde] = createSignal<Bits>([1, 1, 1, 0]);
  const [medida, setMedida] = createSignal<MedidaFi>("n-c");
  const [cuota, setCuota] = createSignal(c === "de-uno" ? 3 : 2);
  const [error, setError] = createSignal("");
  const crecer: Crecer = c === "de-uno" ? "de-uno" : "duplicar";

  const trazar = (preguntar: boolean): PasoSaldo[] => {
    const o = ops();
    if (c === "contador") return saldoContador(o, preguntar);
    if (c === "empieza") return saldoCaso("inicio", o, desde(), preguntar);
    if (c === "credito")
      return saldoCaso("credito", o, [0, 0, 0, 0], preguntar);
    if (c === "pila") return saldoPila(o, preguntar);
    if (c === "array") return saldoArray(o, "2n-c", preguntar);
    if (c === "candidatos") return saldoArray(o, medida());
    return saldoCuota(o, cuota(), crecer, preguntar && c === "cuota");
  };

  const r = usarPasos<PasoSaldo>(
    () => raiz,
    () => trazar(true),
  );
  const ancho = usarAncho(() => raiz);
  const lienzo = () => ancho() - 40;
  const paso = r.paso;
  const hechos = () => paso().asientos.slice(0, paso().hechas);
  const ultimo = () => hechos().at(-1);
  const estado = () => ultimo()?.despues ?? paso().inicial;
  const hasta = () => balance(hechos(), paso().fiInicial);
  const rojo = () => primerRojo(hechos());

  const recargar = (alFinal: boolean, preguntar = false) => {
    r.cargar(trazar(preguntar));
    if (alFinal) r.irA(Math.max(0, r.pasos().length - 2));
  };
  const agregar = (nuevas: readonly Operacion[]) => {
    if (ops().length + nuevas.length > TOPE)
      return setError(`Caben ${TOPE} operaciones: quita alguna.`);
    setError("");
    setOps([...ops(), ...nuevas]);
    flush();
    recargar(true);
  };
  const quitar = () => {
    setError("");
    setOps(ops().slice(0, -1));
    flush();
    recargar(true);
  };
  const vaciar = () => {
    setError("");
    setOps([]);
    flush();
    recargar(false);
  };

  const enviarDesde = (texto: string) => {
    const l = leerBits(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setDesde(l.bits);
    flush();
    recargar(false, true);
  };

  const linea = () => {
    if (c === "cuota" || c === "de-uno") return cuota();
    const valores = new Set(paso().asientos.map((a) => a.amortizado));
    return valores.size === 1 ? [...valores][0] : undefined;
  };

  const claveDe = () => {
    const a = ultimo();
    if (!a || r.espera()) return undefined;
    return a.copia ? "copia" : a.op.tipo === "push" ? "push" : a.op.tipo;
  };
  const lineas = () => {
    const cabeza = [
      { texto: COMENTARIO[c] ?? `# Φ = ${medida().replace("-", " − ")}` },
      { texto: FORMULA },
    ];
    const cuerpo: readonly { texto: string; clave?: string }[] =
      paso().inicial.tipo === "contador"
        ? CODIGO_CONTADOR
        : paso().inicial.tipo === "pila"
          ? CODIGO_PILA
          : codigoArray(crecer);
    return [
      ...cabeza,
      ...cuerpo.map((l) => ({
        texto: l.texto,
        activa:
          l.clave === claveDe() ||
          (claveDe() === "copia" && l.clave === "push"),
      })),
    ];
  };

  const esCondicion = c === "empieza" || c === "credito";
  const tituloSaldo =
    c === "cuota" || c === "de-uno"
      ? "Saldo; la línea gruesa es 0"
      : "Φ, el saldo; la línea gruesa es 0";

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Show
        when={esCondicion}
        fallback={
          <div class="flex flex-wrap items-stretch gap-2">
            <Dato
              nombre="Operación"
              valor={ultimo() ? corto(ultimo()!) : "·"}
            />
            <Dato nombre="Costo real" valor={String(ultimo()?.real ?? "·")} />
            <Dato
              nombre={c === "cuota" || c === "de-uno" ? "Saldo" : "Cambio de Φ"}
              valor={
                c === "cuota" || c === "de-uno"
                  ? cifra(hasta().fiFinal)
                  : ultimo()
                    ? conSigno(ultimo()!.cambio)
                    : "·"
              }
            />
            <Dato
              nombre="Amortizado"
              valor={ultimo() ? cifra(ultimo()!.amortizado) : "·"}
              activa={Boolean(ultimo())}
            />
          </div>
        }
      >
        <div class="flex flex-wrap items-stretch gap-2">
          <Dato nombre="Suma de reales" valor={String(hasta().reales)} />
          <Dato
            nombre="Suma de amortizados"
            valor={cifra(hasta().amortizados)}
          />
          <Dato nombre="Φ(inicial)" valor={cifra(hasta().fiInicial)} />
          <Dato
            nombre="¿Cubre lo pagado?"
            valor={hasta().cubre ? "Sí" : "No"}
            activa={hasta().cubre}
          />
        </div>
      </Show>

      <svg
        role="img"
        aria-label={`Tras ${paso().hechas} operaciones costaron ${hasta().reales} y el saldo es ${cifra(hasta().fiFinal)}.${rojo() ? " La cuenta cayó en rojo." : ""}`}
        viewBox={`0 0 ${lienzo()} ${ALTO_FILA + 14 + ALTO_LIBRO}`}
        class="h-auto w-full text-foreground"
      >
        <FilaCeldas
          celdas={() => celdasDe(estado(), ultimo())}
          lienzo={lienzo}
        />
        <Libro
          asientos={() => paso().asientos}
          fiInicial={() => paso().fiInicial}
          hechas={() => paso().hechas}
          lienzo={lienzo}
          linea={linea}
          tituloSaldo={tituloSaldo}
          y={ALTO_FILA + 14}
        />
      </svg>

      <p class="m-0 type-caption text-muted-foreground">{NOTAS[c]}</p>

      <div class="flex flex-col gap-3 border-t border-border pt-3">
        <Show when={c === "candidatos"}>
          <Selector
            etiqueta="Tu potencial"
            opciones={CANDIDATOS}
            valor={medida}
            alElegir={(v) => {
              setMedida(v);
              flush();
              recargar(false);
            }}
          />
        </Show>
        <Show when={c === "cuota" || c === "de-uno"}>
          <Selector
            etiqueta="Cuota por push"
            opciones={CUOTAS}
            valor={() => String(cuota())}
            alElegir={(v) => {
              setCuota(Number(v));
              flush();
              recargar(false);
            }}
          />
        </Show>
        <div
          role="group"
          aria-label="Agregar operaciones a la secuencia"
          class="flex flex-wrap items-center gap-1.5"
        >
          <For each={BOTONES[c]}>
            {(b) => (
              <button
                type="button"
                class={BOTON}
                onClick={() => agregar(b.ops)}
              >
                {b.nombre}
              </button>
            )}
          </For>
          <button type="button" class={DISCRETO} onClick={quitar}>
            Quitar la última
          </button>
          <button type="button" class={DISCRETO} onClick={vaciar}>
            Vaciar
          </button>
        </div>
        <Show when={error() && c !== "empieza"}>
          <p role="alert" class="m-0 type-caption text-destructive">
            {error()}
          </p>
        </Show>
      </div>

      <Show when={c === "empieza"}>
        <CampoDatos
          etiqueta="Empieza en, en bits"
          inicial="0111"
          accion="Empezar"
          error={error}
          alEnviar={enviarDesde}
          ejemplos={[
            { nombre: "0011", texto: "0011" },
            { nombre: "0110", texto: "0110" },
          ]}
        />
      </Show>

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Relato
          paso={paso}
          espera={r.espera}
          aviso={r.aviso}
          responder={r.responder}
          corriendo={r.corriendo}
        />
      </Lateral>
    </div>
  );
}

import { Cinta, type FotoCeldas, type PasoCeldas } from "./cpp-celdas";
import { Grabador } from "./cpp-traza";

export const CODIGO_ATOMICO = [
  "std::atomic<int> a{0};",
  "int e = 0;",
  "a.store(1);                       // escribe",
  "int v = a.load();                 // lee",
  "int w = a.fetch_add(1);           // suma y devuelve el valor anterior",
  "a.compare_exchange_strong(e, 5);  // si vale e, escribe 5",
];

export class Atomico {
  a = 0;
  e = 0;

  store(x: number) {
    this.a = x;
  }

  load() {
    return this.a;
  }

  fetchAdd(x: number) {
    const antes = this.a;
    this.a += x;
    return antes;
  }

  cas(deseado: number) {
    if (this.a === this.e) {
      this.a = deseado;
      return true;
    }
    this.e = this.a;
    return false;
  }
}

export type OpAtomica = "store" | "load" | "fetch_add" | "cas";

export class BancoAtomico {
  x = new Atomico();
  private c = new Cinta();
  private g = new Grabador<FotoCeldas>(() => this.c.foto());

  constructor() {
    this.pintar();
  }

  get pasos() {
    return this.g.pasos;
  }

  private pintar() {
    this.c.cuenta("a", this.x.a);
    this.c.cuenta("e", this.x.e);
  }

  pregunta(p: Parameters<Grabador<FotoCeldas>["pregunta"]>[1]) {
    this.g.pregunta(5, p);
  }

  hacer(op: OpAtomica) {
    let ok = true;
    if (op === "store") {
      this.x.store(1);
      this.nota(2, "store(1)", "Escribe 1, sin leer lo que había.");
    } else if (op === "load") {
      const v = this.x.load();
      this.nota(3, `load(): ${v}`, `Lee ${v}.`);
    } else if (op === "fetch_add") {
      const antes = this.x.fetchAdd(1);
      this.nota(
        4,
        `fetch_add(1): ${antes}`,
        `Lee ${antes} y escribe ${this.x.a} en un solo paso. Nadie puede meterse en medio.`,
      );
    } else {
      const e = this.x.e;
      ok = this.x.cas(5);
      this.nota(
        5,
        `compare_exchange_strong(${e}, 5): ${ok}`,
        ok
          ? `\`a\` valía ${e}, lo esperado: escribe 5.`
          : `\`a\` no valía ${e}. No escribe, y deja en \`e\` lo que encontró: ${this.x.e}.`,
      );
    }
    return ok;
  }

  private nota(linea: number, salida: string, texto: string) {
    this.g.paso(
      linea,
      () => {
        this.pintar();
        this.c.salida.push(salida);
      },
      texto,
    );
  }
}

export function bancoResuelto() {
  const b = new BancoAtomico();
  b.hacer("store");
  b.hacer("fetch_add");
  b.pregunta({
    pregunta: "`a` vale 2 y `e` vale 0. ¿Escribe 5?",
    opciones: [
      { id: "no", texto: "No: `a` no vale lo esperado" },
      { id: "si", texto: "Sí: lo escribe siempre" },
    ],
    respuesta: () => (b.x.a === 5 ? "si" : "no"),
    pista: "«Si vale `e`, escribe 5».",
    acierto: "Corre.",
  });
  b.hacer("cas");
  b.pregunta({
    pregunta: "Ahora `e` vale 2. Otra vez, ¿qué hace?",
    opciones: [
      { id: "si", texto: "Escribe 5" },
      { id: "no", texto: "Vuelve a fallar" },
    ],
    respuesta: () => (b.x.a === 5 ? "si" : "no"),
    pista: "El fallo actualizó `e` con lo que encontró.",
    acierto: "Corre.",
  });
  b.hacer("cas");
  return b;
}

export const pasosAtomico = (b: BancoAtomico): PasoCeldas[] =>
  b.pasos.map((p) => ({ ...p, codigo: CODIGO_ATOMICO }));

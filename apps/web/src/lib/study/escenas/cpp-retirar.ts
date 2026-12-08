import { Mesa, opciones, type Capitulo } from "./cpp-mesa";

export type Modo = "nada" | "hazard" | "rcu";

export interface Lector {
  id: string;
  tiene?: string;
  protege?: string;
  region?: number;
}

export class Reclamo {
  version = 1;
  lectores: Lector[];
  retirados: { nombre: string; desde: number }[] = [];
  liberados: string[] = [];
  periodo = 0;
  usoTrasLiberar = false;

  constructor(
    readonly modo: Modo,
    lectores = 1,
  ) {
    this.lectores = Array.from({ length: lectores }, (_, k) => ({
      id: `lector${k + 1}`,
    }));
  }

  get actual() {
    return `v${this.version}`;
  }

  private lector(id: string) {
    return this.lectores.find((l) => l.id === id)!;
  }

  cargar(id: string) {
    const l = this.lector(id);
    if (this.modo === "rcu" && l.region === undefined) l.region = this.periodo;
    l.tiene = this.actual;
    if (this.modo === "hazard") l.protege = this.actual;
    return l.tiene;
  }

  usar(id: string) {
    const l = this.lector(id);
    if (l.tiene && this.liberados.includes(l.tiene)) this.usoTrasLiberar = true;
    return this.usoTrasLiberar;
  }

  terminar(id: string) {
    const l = this.lector(id);
    delete l.tiene;
    delete l.protege;
    delete l.region;
    return this.barrer();
  }

  reemplazar() {
    const viejo = this.actual;
    this.version += 1;
    return viejo;
  }

  borrarYa(viejo: string) {
    this.liberados.push(viejo);
  }

  private retenido(r: { nombre: string; desde: number }) {
    return this.modo === "hazard"
      ? this.lectores.some((l) => l.protege === r.nombre)
      : this.lectores.some(
          (l) => l.region !== undefined && l.region <= r.desde,
        );
  }

  retirar(viejo: string) {
    this.retirados.push({ nombre: viejo, desde: this.periodo });
    this.periodo += 1;
    return this.barrer();
  }

  private barrer() {
    const salen = this.retirados.filter((r) => !this.retenido(r));
    this.retirados = this.retirados.filter((r) => this.retenido(r));
    const nombres = salen.map((r) => r.nombre);
    this.liberados.push(...nombres);
    return nombres;
  }
}

const USO = {
  id: "uso",
  titulo: "Un lector usa un objeto ya liberado",
  norma: "[basic.life]",
} as const;

function pintar(m: Mesa, r: Reclamo) {
  for (const id of ["compartido", "pendiente", "libre"])
    if (m.esta(id)) m.quitar(id);
  for (const l of r.lectores) {
    if (m.esta(l.id)) m.quitar(l.id);
    m.poner("lectores", {
      id: l.id,
      titulo: l.id,
      lineas: [
        l.tiene ? `tiene ${l.tiene}` : "no tiene nada",
        ...(l.protege ? [`publica: uso ${l.protege}`] : []),
        ...(l.region !== undefined ? ["región abierta"] : []),
      ],
    });
  }
  m.poner("memoria", {
    id: "compartido",
    titulo: `dato → ${r.actual}`,
    estado: "gana",
    etiqueta: "lo que ve quien llega",
  });
  if (r.retirados.length)
    m.poner("memoria", {
      id: "pendiente",
      titulo: r.retirados.map((x) => x.nombre).join(", "),
      lineas: ["retirado, sin borrar"],
      estado: "nueva",
      etiqueta: "espera",
    });
  if (r.liberados.length)
    m.poner("memoria", {
      id: "libre",
      titulo: r.liberados.join(", "),
      lineas: ["liberado"],
      estado: "apagada",
      etiqueta: "ya no existe",
    });
}

const zonas = [
  ["lectores", "Los lectores"],
  ["memoria", "La memoria"],
] as const;

function problema(): Capitulo {
  const m = new Mesa(zonas);
  const r = new Reclamo("nada");
  const codigo = [
    "Cosa* p = dato.load();        // lector",
    "Cosa* viejo = dato.exchange(nuevo);   // escritor",
    "delete viejo;                 // escritor",
    "usar(*p);                     // lector",
  ];
  m.g.paso(
    0,
    () => {
      pintar(m, r);
      r.cargar("lector1");
      pintar(m, r);
    },
    "Viene de **sin bloqueo** y de **modelo de memoria**. Un hilo lee un objeto compartido a través de un puntero atómico.",
  );
  m.g.paso(
    1,
    () => {
      r.reemplazar();
      pintar(m, r);
    },
    "Otro hilo lo reemplaza por uno nuevo, y quiere borrar el viejo. ¿Cuándo?",
  );
  m.g.pregunta(2, {
    pregunta: "¿Puede hacer `delete viejo` en la línea siguiente?",
    opciones: opciones([
      ["no", "No: un lector puede tenerlo en la mano"],
      ["si", "Sí: el puntero atómico ya apunta al nuevo"],
    ]),
    respuesta: () => {
      r.borrarYa("v1");
      return r.usar("lector1") ? "no" : "si";
    },
    pista:
      "`exchange` cambia a qué apunta `dato`. No sabe quién leyó el valor anterior.",
    acierto:
      "El atómico evita la carrera sobre el puntero, no sobre el objeto. Y `exchange` no borra nada.",
  });
  m.g.paso(
    3,
    () => {
      pintar(m, r);
      m.fallo = USO;
    },
    "El lector usa memoria que ya no existe: un uso después de liberar.",
  );
  m.g.paso(
    3,
    () => {},
    "Con un cerrojo no hay problema, pero todos los lectores lo pagan, y eso es lo que se quería evitar. Hace falta **recuperar memoria de forma diferida**: borrar cuando se pueda demostrar que nadie mira.",
  );
  return m.capitulo(codigo);
}

function hazard(): Capitulo {
  const m = new Mesa(zonas);
  const r = new Reclamo("hazard");
  const codigo = [
    "std::hazard_pointer h = std::make_hazard_pointer();",
    "Nombre* p = h.protect(nombre);     // ya no se puede borrar",
    "usar(*p);",
    "// al destruirse h, deja de proteger",
    "",
    "nombre.exchange(nuevo)->retire();  // escritor",
  ];
  m.g.paso(
    0,
    () => pintar(m, r),
    "Un **hazard pointer** es un puntero que un hilo publica para decir «estoy usando este objeto». Modelo del borrador, en `<hazard_pointer>`, sin ejecutar: esta Mac no lo tiene, y a octubre de 2026 ninguna tabla da versión.",
  );
  m.g.paso(
    1,
    () => {
      r.cargar("lector1");
      pintar(m, r);
    },
    "El lector publica `v1` antes de tocarlo.",
  );
  m.g.pregunta(5, {
    pregunta: "El escritor reemplaza y llama a `retire`. ¿Se borra `v1` ya?",
    opciones: opciones([
      ["no", "No: se borrará cuando nadie lo proteja"],
      ["si", "Sí: `retire` borra"],
    ]),
    respuesta: () => {
      const salen = r.retirar(r.reemplazar());
      return salen.length ? "si" : "no";
    },
    pista: "El lector publicó `v1`.",
    acierto: "Retirar nunca borra en el momento: difiere el borrado.",
  });
  m.g.paso(
    5,
    () => pintar(m, r),
    "`dato` ya apunta a `v2`, y `v1` espera a un lado.",
  );
  m.g.paso(
    2,
    () => {
      r.usar("lector1");
      pintar(m, r);
    },
    "`usar(*p)` es seguro: `v1` sigue ahí.",
  );
  m.g.paso(
    3,
    () => {
      r.terminar("lector1");
      pintar(m, r);
    },
    "Al destruirse `h`, deja de proteger, y ya se puede borrar. Publicar cuesta algo en **cada** lectura, objeto por objeto, a cambio de dejar poca memoria pendiente.",
  );
  return m.capitulo(codigo);
}

function rcu(): Capitulo {
  const m = new Mesa(zonas);
  const r = new Reclamo("rcu", 2);
  const codigo = [
    "std::scoped_lock guardia(std::rcu_default_domain());",
    "usar(*dato.load());",
    "// fin de la región",
    "",
    "std::rcu_retire(dato.exchange(nuevo));   // escritor",
  ];
  m.g.paso(
    0,
    () => {
      r.cargar("lector1");
      pintar(m, r);
    },
    "**RCU** (read-copy-update) reparte de otra forma. El lector abre una región protegida, muy barata, sin decir qué objeto usa. Modelo del borrador, en `<rcu>`, sin ejecutar. Ese `scoped_lock` no toma ningún cerrojo que frene a los lectores.",
  );
  m.g.paso(
    4,
    () => {
      r.retirar(r.reemplazar());
      pintar(m, r);
    },
    "El escritor copia, cambia y publica la versión nueva. `rcu_retire` programa el borrado de la vieja.",
  );
  m.g.paso(
    1,
    () => {
      r.cargar("lector2");
      pintar(m, r);
    },
    "Un lector que llega después ya ve `v2`.",
  );
  m.g.pregunta(2, {
    pregunta: "Termina `lector2`, y `lector1` sigue dentro. ¿Se libera `v1`?",
    opciones: opciones([
      ["no", "No: espera a las regiones que ya estaban abiertas"],
      ["si", "Sí: ya terminó un lector"],
    ]),
    respuesta: () => (r.terminar("lector2").length ? "si" : "no"),
    pista: "`lector1` abrió su región antes de retirar.",
    acierto:
      "Basta con esperar a las regiones que ya estaban abiertas al retirar.",
  });
  m.g.paso(
    2,
    () => pintar(m, r),
    "Con un solo lector dentro basta para que `v1` espere.",
  );
  m.g.paso(
    2,
    () => {
      r.terminar("lector1");
      pintar(m, r);
    },
    "Ahora sí. Con RCU leer es casi gratis: conviene si se lee muchísimo y se escribe poco, pero la memoria retirada puede esperar en grupo.",
  );
  return m.capitulo(codigo);
}

export const CAPITULOS_RETIRAR = { problema, hazard, rcu } as const;
export type CapituloRetirar = keyof typeof CAPITULOS_RETIRAR;

export type Jugada = "cargar" | "usar" | "terminar" | "reemplazar" | "liberar";

export function jugar(r: Reclamo, j: Jugada) {
  const m = new Mesa(zonas);
  const logros = new Set<string>();
  const texto = () => {
    const l = r.lectores[0]!;
    if (j === "cargar") {
      return `Tiene \`${r.cargar(l.id)}\`.`;
    }
    if (j === "usar") {
      if (!l.tiene) return "No tiene nada que usar.";
      if (r.usar(l.id)) {
        m.fallo = USO;
        logros.add("fallo");
        return "Uso después de liberar.";
      }
      return `Usa \`${l.tiene}\`, y sigue vivo.`;
    }
    if (j === "terminar") {
      const salen = r.terminar(l.id);
      if (salen.length) logros.add("diferido");
      return salen.length
        ? `Terminó, y se libera \`${salen.join(", ")}\`.`
        : "Terminó.";
    }
    if (j === "reemplazar") {
      r.reemplazar();
      return `\`dato\` apunta ahora a \`${r.actual}\`. El viejo sigue en memoria.`;
    }
    const viejo = `v${r.version - 1}`;
    if (
      r.version === 1 ||
      r.liberados.includes(viejo) ||
      r.retirados.some((x) => x.nombre === viejo)
    )
      return "No hay ningún objeto viejo.";
    if (r.modo === "nada") {
      r.borrarYa(viejo);
      return `\`delete ${viejo}\`, en el momento.`;
    }
    const salen = r.retirar(viejo);
    if (salen.length === 0) logros.add("espera");
    return salen.length
      ? `\`retire\`: nadie mira \`${viejo}\`, y se libera.`
      : `\`retire\`: \`${viejo}\` espera, porque un lector puede usarlo.`;
  };
  m.g.paso(0, () => {
    const dice = texto();
    pintar(m, r);
    return dice;
  });
  return { ...m.capitulo([`// ${j}`]), logros };
}

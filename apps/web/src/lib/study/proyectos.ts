export interface Hito {
  numero: number;
  unidad: number;
  grado: string;
  titulo: string;
  ayuda: string;
  href: string;
  temaId: string;
  exerciseId: string;
}

export interface Proyecto {
  titulo: string;
  descripcion: string;
  hitos: Hito[];
}

const buscador = [
  {
    unidad: 0,
    grado: "Aplicar",
    titulo: "Cuenta una palabra en un texto",
    ayuda: "Interfaz dada, ejemplos y pistas",
  },
  {
    unidad: 4,
    grado: "Aplicar",
    titulo: "Lee el corpus sin copiarlo",
    ayuda: "Interfaz dada; empieza sin compilar",
  },
  {
    unidad: 5,
    grado: "Aplicar",
    titulo: "Opciones de terminal y errores con nombre",
    ayuda: "Interfaz dada; solo ejemplos",
  },
  {
    unidad: 7,
    grado: "Elegir",
    titulo: "Un índice invertido que ordena resultados",
    ayuda: "Tú eliges la estructura y la justificas",
  },
  {
    unidad: 9,
    grado: "Elegir",
    titulo: "Indexa en varios hilos",
    ayuda: "Tú eliges cómo compartir el texto",
  },
  {
    unidad: 10,
    grado: "Definir",
    titulo: "Un servidor async que no hace esperar",
    ayuda: "Tú diseñas los tipos y sus tests",
  },
  {
    unidad: 12,
    grado: "Proponer",
    titulo: "Una API pública lista para publicar",
    ayuda: "Tú propones la API del crate",
  },
].map((h, i) => ({
  ...h,
  numero: i + 1,
  href: `/rust/proyecto-buscador-${i + 1}/`,
  temaId: `rust/temas/proyecto-buscador-${i + 1}`,
  exerciseId: `rust-proyecto-buscador-${i + 1}`,
}));

const proyectos: Record<string, Proyecto> = {
  rust: {
    titulo: "Un buscador de texto",
    descripcion:
      "Empieza como una herramienta de terminal, crece a un parser sin copias, un índice e indexación en paralelo, termina como un servidor async y se publica como crate.",
    hitos: buscador,
  },
};

export function proyectoDe(trackId: string): Proyecto | undefined {
  return proyectos[trackId];
}

// El agotamiento hay que pedirlo con un truco, y solo cubre la etiqueta
type Accion =
  | { tipo: "buscar"; texto: string }
  | { tipo: "respuesta"; items: Item[] };

function jamas(x: never): never { throw new Error("caso no cubierto"); }

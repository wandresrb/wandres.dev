// Un editor de texto enriquecido modesto
const tipos = [
  "insertarTexto", "borrarRango", "aplicarFormato", "quitarFormato",
  "partirBloque", "unirBloques", "cambiarTipoBloque", "moverNodo",
  "insertarTabla", "redimensionarColumna", "insertarComentario", "anclarEnlace",
];

const casos = tipos.length ** 2; // 144 funciones de transformacion distintas

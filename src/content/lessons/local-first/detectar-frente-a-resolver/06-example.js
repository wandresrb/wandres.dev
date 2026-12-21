// La politica es un dato del tipo, no una rama del motor de sincronizacion
const politicas = {
  contador:   (a, b, base) => base + (a - base) + (b - base), // conmuta: no hay litigio
  etiquetas:  (a, b)       => new Set([...a, ...b]),          // union: fusion semantica
  titulo:     (a, b)       => ({ requiereDecision: [a, b] }), // devuelve el caso al humano
  colorFondo: (a, b)       => masReciente(a, b),              // trivial: nadie lo va a llorar
};

function resolver(campo, izquierda, derecha, base) {
  const politica = politicas[campo] ?? politicas.titulo; // por defecto, preguntar
  return politica(izquierda, derecha, base);
}

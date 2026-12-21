module.exports = grammar({
  name: "mini",

  // nodos permitidos en cualquier posicion: espacios y comentarios
  extras: (r) => [/\s/, r.comment],

  // regla que define que es una palabra, para las palabras reservadas
  word: (r) => r.identifier,

  // pares de reglas cuya ambiguedad se resuelve explorando en paralelo
  conflicts: (r) => [[r.expresion, r.patron]],

  // tokens que produce un escaner escrito a mano en C
  externals: (r) => [r.cadena_cruda, r.fin_de_bloque],

  rules: {
    fuente: (r) => repeat(r._sentencia),

    _sentencia: (r) => choice(r.asignacion, r.llamada),

    asignacion: (r) =>
      seq(field("izquierda", r.identifier), "=", field("derecha", r._expr)),

    suma: (r) => prec.left(1, seq(r._expr, "+", r._expr)),
    producto: (r) => prec.left(2, seq(r._expr, "*", r._expr)),

    comment: (_) => token(seq("--", /.*/)),
    identifier: (_) => /[a-zA-Z_][a-zA-Z0-9_]*/,
  },
});

// El objeto que la interfaz necesita: procedencia, diferencia y salidas
function prepararDecision(hermanos, campo) {
  return {
    campo,
    opciones: hermanos.map((h) => ({
      valor: h.valor,
      origen: nombreLegible(h.replica),        // "tu movil", no "replica a2f9"
      cuando: fechaRelativa(h.escritoEn),      // "el martes por la tarde"
      cambios: diferenciaResaltada(h.valor, hermanos),
    })),
    salidas: ["conservar ambas", "elegir una", "decidir mas tarde"],
    reversible: true, // sin esto, no formules la pregunta
  };
}

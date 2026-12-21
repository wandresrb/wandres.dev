// La entrada oculta, hecha explícita: un reducer puro.
type Estado = { total: number };
type Evento = { tipo: "sumar"; monto: number } | { tipo: "reiniciar" };

function reducir(estado: Estado, evento: Evento): Estado {
  switch (evento.tipo) {
    case "sumar":     return { total: estado.total + evento.monto };
    case "reiniciar": return { total: 0 };
  }
}
// Ahora s es un argumento a la vista: mismo (estado, evento), mismo resultado.

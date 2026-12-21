// La pregunta dificil no es como borrar, sino cuando es seguro hacerlo
function sePuedeRecolectar(marca, resumenesCausalesConocidos) {
  // solo si TODAS las replicas que existen han visto ya el borrado
  return resumenesCausalesConocidos.every((vv) => yaVisto(vv, marca.id));
  // y "todas las replicas que existen" es una afirmacion sobre el futuro:
  // no hay forma local de saber que no aparecera una manana con datos viejos
}

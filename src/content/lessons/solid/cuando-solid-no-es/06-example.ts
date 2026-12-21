// La decision no es un benchmark: es una funcion de coste ponderada
function elegirStack(p: Proyecto) {
  if (p.dependeDeLibsSoloReact) return "React";        // ecosistema manda
  if (p.equipoReact && p.plazoCorto) return "React";   // familiaridad manda
  if (p.sitioCasiEstatico) return "Astro + isla Solid"; // contenido manda
  if (p.politicaExigeRespaldo) return "opcion conservadora";
  if (p.interaccionMuyDinamica && p.equipoDispuesto) return "Solid"; // aqui brilla
  return "la que el equipo mantenga mejor";            // por defecto, lo aburrido
}

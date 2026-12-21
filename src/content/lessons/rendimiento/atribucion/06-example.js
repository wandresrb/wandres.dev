function objetivoPersonalizado(el) {
  if (el?.dataset?.nombre) return el.dataset.nombre;
  // Devolver undefined hace que se use el selector por defecto.
}

onLCP(enviar, { generateTarget: objetivoPersonalizado });
onINP(enviar, { generateTarget: objetivoPersonalizado });
onCLS(enviar, { generateTarget: objetivoPersonalizado });

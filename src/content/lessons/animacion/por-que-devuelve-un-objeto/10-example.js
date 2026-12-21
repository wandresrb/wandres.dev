// Cancelar solo la animacion de entrada, sea quien sea quien la creo
for (const a of el.getAnimations()) {
  if (a.id === 'entrada') a.cancel();
}

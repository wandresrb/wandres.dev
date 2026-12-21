function velocidadGlobal(v) {
  for (const a of document.getAnimations()) a.updatePlaybackRate(v);
}

velocidadGlobal(0.1);   // todo a camara lenta
velocidadGlobal(1);     // normal

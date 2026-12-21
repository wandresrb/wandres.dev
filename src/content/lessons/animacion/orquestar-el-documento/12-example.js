let factor = 1;

function activarCamaraLenta(v) {
  factor = v;
  const aplicar = () => {
    for (const a of document.getAnimations()) {
      if (a.playbackRate !== factor) a.updatePlaybackRate(factor);
    }
    if (factor !== 1) requestAnimationFrame(aplicar);
  };
  aplicar();
}

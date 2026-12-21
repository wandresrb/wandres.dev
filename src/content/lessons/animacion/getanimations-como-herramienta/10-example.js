setInterval(() => {
  const eternas = document.getAnimations().filter((a) => {
    const t = a.effect?.getComputedTiming?.();
    return t && !Number.isFinite(t.activeDuration) && a.playState === "running";
  });
  if (eternas.length) console.warn(`${eternas.length} animaciones infinitas activas`, eternas);
}, 5000);

function velocidad(v) {
  for (const a of document.getAnimations()) a.updatePlaybackRate(v);
}

addEventListener('keydown', (e) => {
  if (!e.altKey) return;
  if (e.key === '1') velocidad(1);
  if (e.key === '2') velocidad(0.25);
  if (e.key === '3') velocidad(0.05);
});

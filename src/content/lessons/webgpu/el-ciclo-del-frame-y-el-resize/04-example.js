const MAX_DPR = 2;

function ajustarTamano() {
  const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(1, Math.min(Math.round(rect.width  * dpr), maxDim));
  const h = Math.max(1, Math.min(Math.round(rect.height * dpr), maxDim));

  if (canvas.width === w && canvas.height === h) return false;

  canvas.width = w;
  canvas.height = h;
  recrearTexturasDependientes(w, h);
  return true;
}

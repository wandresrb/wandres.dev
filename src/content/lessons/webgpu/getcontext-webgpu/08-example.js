const dpr = Math.min(window.devicePixelRatio || 1, 2);
const rect = canvas.getBoundingClientRect();
canvas.width  = Math.max(1, Math.round(rect.width  * dpr));
canvas.height = Math.max(1, Math.round(rect.height * dpr));

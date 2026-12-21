// Los tres casos que hay que cubrir siempre
window.addEventListener("load", () => ScrollTrigger.refresh());

document.fonts.ready.then(() => ScrollTrigger.refresh());

const obs = new ResizeObserver(() => ScrollTrigger.refresh());
obs.observe(document.querySelector(".contenido-dinamico"));

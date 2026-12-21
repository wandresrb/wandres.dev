const tl = createTimeline({ defaults: { duration: 600, ease: "outExpo" } });

tl.add(".titulo", { opacity: [0, 1], y: [24, 0] })
  .add(".subtitulo", { opacity: [0, 1] }, "-=400")
  .add(".cta", { scale: [0.9, 1] }, "-=300");

tl.pause();
document.querySelector("#lanzar").addEventListener("click", () => tl.restart());

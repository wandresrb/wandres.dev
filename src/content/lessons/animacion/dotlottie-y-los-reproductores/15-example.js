const caja = document.querySelector("#caja");
new IntersectionObserver(async ([e], obs) => {
  if (!e.isIntersecting) return;
  obs.disconnect();
  const { default: lottie } = await import("lottie-web/build/player/lottie_light");
  lottie.loadAnimation({ container: caja, renderer: "svg", loop: true, autoplay: true, path: "/a.json" });
}, { rootMargin: "300px" }).observe(caja);

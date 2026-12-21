const mm = gsap.matchMedia(contenedor);   // ambito por defecto para todos los bloques

mm.add("(min-width: 900px)", () => {
  gsap.from(".titulo", { autoAlpha: 0 });  // busca dentro de "contenedor"
});

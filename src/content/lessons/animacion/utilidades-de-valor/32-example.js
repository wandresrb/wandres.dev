const posicionValida = gsap.utils.pipe(
  gsap.utils.clamp(0, 1200),
  gsap.utils.snap(20),
  gsap.utils.mapRange(0, 1200, 0, 100),
);

const conUnidad = gsap.utils.unitize(posicionValida, '%');
conUnidad(640);   // "53.333...%" tras recortar, pegar a 20 y mapear

const recortar = gsap.utils.clamp(0, 100);
recortar(-12);   // 0
recortar(250);   // 100

const aPorcentaje = gsap.utils.mapRange(0, 800, 0, 100);
aPorcentaje(400);   // 50

const aRejilla = gsap.utils.snap(8);
aRejilla(13);   // 16

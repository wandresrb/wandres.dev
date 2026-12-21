const aOpacidad = gsap.utils.pipe(
gsap.utils.normalize(0, 600),
gsap.utils.clamp(0, 1),
gsap.parseEase('power2.out'),
(v) => 1 - v,
);

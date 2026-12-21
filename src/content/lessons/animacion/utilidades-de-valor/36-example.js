const a = gsap.utils.pipe(gsap.utils.clamp(0, 1200), gsap.utils.mapRange(0, 1200, 0, 100));
const b = gsap.utils.pipe(gsap.utils.mapRange(0, 1200, 0, 100), gsap.utils.clamp(0, 1200));

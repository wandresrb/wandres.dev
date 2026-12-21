const componer = (a, b) => (p) => b(a(p));
gsap.registerEase('doble', componer(
  gsap.parseEase('power2.in'),
  gsap.parseEase('sine.out'),
));

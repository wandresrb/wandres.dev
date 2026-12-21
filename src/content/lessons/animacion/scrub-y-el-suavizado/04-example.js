// Caro: dispara layout en cada frame de scroll
gsap.to(".panel", { width: "80vw", scrollTrigger: { scrub: true, /* ... */ } });

// Barato: el compositor se encarga
gsap.to(".panel", { scaleX: 0.8, scrollTrigger: { scrub: true, /* ... */ } });

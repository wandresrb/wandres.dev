gsap.to(".nave", {
  duration: 5,
  ease: "power1.inOut",
  motionPath: {
    path: "#ruta",
    align: "#ruta",
    alignOrigin: [0.5, 0.5],
    autoRotate: true,
  },
});

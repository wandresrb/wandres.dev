// Un icono dibujado apuntando hacia arriba necesita 90 grados de correccion
gsap.to(".flecha", {
  duration: 4,
  motionPath: { path: "#ruta", align: "#ruta", alignOrigin: [0.5, 0.5], autoRotate: 90 },
});

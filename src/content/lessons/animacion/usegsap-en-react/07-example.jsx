useGSAP(
  () => {
    ScrollTrigger.create({
      trigger: contenedor.current,
      start: "top 70%",
      onEnter: () => marcarVisto(id),
    });
  },
  { scope: contenedor, dependencies: [id], revertOnUpdate: true }
);

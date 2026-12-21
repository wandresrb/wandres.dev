// Un sumario que se mantiene activo desde su titulo hasta el pie del articulo
ScrollTrigger.create({
  trigger: ".articulo h1",
  endTrigger: ".articulo footer",
  start: "top 20%",
  end: "bottom 80%",
  toggleClass: { targets: ".sumario", className: "visible" },
});

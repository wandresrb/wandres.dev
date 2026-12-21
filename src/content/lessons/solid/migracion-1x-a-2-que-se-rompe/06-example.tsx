// 1.x: sin batch, dos propagaciones; con batch, una
batch(() => {
  setNombre("Ada");
  setApellido("Lovelace");
});

// 2.0: el planificador agrupa solo; batch sobra
setNombre("Ada");
setApellido("Lovelace"); // una sola propagacion al final del tick

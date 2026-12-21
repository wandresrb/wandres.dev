const track = createReaction(() => {
  console.log("cambió; me re-armo para la próxima");
  track(() => dato()); // vuelve a observar
});

track(() => dato());

if (import.meta.hot) {
  import.meta.hot.accept("./config.js", (nuevaConfig) => {
    aplicarConfig(nuevaConfig.default);
  });
  import.meta.hot.accept(["./a.js", "./b.js"], ([a, b]) => {
    // recibe un array alineado con el orden de las deps
  });
}

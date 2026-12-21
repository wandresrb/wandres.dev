// Esta linea le dice al bundler donde partir el grafo en un chunk aparte
const editor = await import("./editor-pesado.js");
// El codigo del editor no viaja en el bundle inicial: se pide al usarse

try {
  const mod = await import("./editor.ts");
  mod.render();
} catch (e) {
  mostrarFallback();   // la red falló: degrada con gracia
}

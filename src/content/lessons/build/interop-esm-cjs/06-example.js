// desde un módulo CommonJS
async function cargar() {
  const { render } = await import("./editor.mjs"); // import() sí funciona
  render();
}

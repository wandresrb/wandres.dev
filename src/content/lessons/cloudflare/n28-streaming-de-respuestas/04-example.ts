const respuesta = await fetch("/api/chat", { method: "POST", body });
const lector = respuesta.body.pipeThrough(new TextDecoderStream()).getReader();

while (true) {
  const { value, done } = await lector.read();
  if (done) break;
  for (const linea of value.split("\n")) {
    if (!linea.startsWith("data: ")) continue;
    const carga = linea.slice(6);
    if (carga === "[DONE]") break;
    salida.textContent += JSON.parse(carga).response;
  }
}

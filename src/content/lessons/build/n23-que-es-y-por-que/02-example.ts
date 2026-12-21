// Import estatico: entra en el bundle inicial, se evalua al arrancar
import { editorPesado } from "./editor";

// Import dinamico: punto de corte, un chunk aparte que baja bajo demanda
async function abrirEditor() {
  const { editorPesado } = await import("./editor");
  editorPesado();
}

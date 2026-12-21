// La prueba honesta no es un banco de pruebas: es tu peor caso
// escrito dos veces detras de la misma interfaz propia
export function crearDocumentoDeProyecto() {
  const doc = new LoroDoc();
  doc.configTextStyle({ bold: { expand: "after" } });
  return {
    titulo: doc.getText("titulo"),
    arbol: doc.getTree("tareas"),
    exportar: () => doc.export({ mode: "snapshot" }),
  };
}

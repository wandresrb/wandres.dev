// Ejemplo de limitación en la web: la necesidad de un gesto de usuario
async function guardarArchivoWeb(contenido: string) {
  // Obliga a mostrar un diálogo modal al usuario en cada llamada
  const handle = await window.showSaveFilePicker({
    suggestedName: 'datos.json',
  });
  const writable = await handle.createWritable();
  await writable.write(contenido);
  await writable.close();
}

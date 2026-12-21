// Verificacion automatizable de que un ciclo no deja instancias vivas
async function verificarCiclo(nombreClase, ciclo, vueltas = 5) {
  const vivas = [];

  for (let i = 0; i < vueltas; i++) {
    await ciclo();
    // Ceder para que se completen desmontajes asincronos
    await new Promise(r => setTimeout(r, 100));
    vivas.push(registroDeInstancias.informe()
      .find(f => f.clase === nombreClase)?.vivas ?? 0);
  }

  console.table(vivas.map((v, i) => ({ vuelta: i + 1, instanciasVivas: v })));
  const crece = vivas.at(-1) > vivas[0];
  console.log(crece
    ? 'FUGA: el numero de instancias vivas crece con cada ciclo.'
    : 'Estable: el ciclo no acumula instancias.');
  return !crece;
}

// Ejemplo de ciclo: sustituye por el flujo real de tu aplicacion
// await verificarCiclo('ComponenteDetalle', async () => {
//   abrirDetalle(42);
//   await new Promise(r => setTimeout(r, 200));
//   cerrarDetalle();
// });

// hilo principal
let buffer = new Float32Array(48_000 * 4).buffer;

async function procesar(ganancia) {
  const id = crypto.randomUUID();
  const promesa = new Promise((resolver) => {
    const alRecibir = (e) => {
      if (e.data.id !== id) return;
      trabajador.removeEventListener('message', alRecibir);
      buffer = e.data.buffer;                // recuperamos la propiedad
      resolver(new Float32Array(buffer));
    };
    trabajador.addEventListener('message', alRecibir);
  });
  trabajador.postMessage({ id, buffer, ganancia }, [buffer]);
  return promesa;
}

let device: GPUDevice | null = null;
let recursos: Recursos | null = null;
let intentos = 0;

async function inicializar(canvas: HTMLCanvasElement): Promise<void> {
  const adaptador = await navigator.gpu?.requestAdapter();
  if (!adaptador) throw new Error("sin adaptador WebGPU");

  device = await adaptador.requestDevice({ label: "device-principal" });
  vigilarPerdida(canvas);

  const contexto = canvas.getContext("webgpu")!;
  contexto.configure({
    device,
    format: navigator.gpu.getPreferredCanvasFormat(),
    alphaMode: "premultiplied",
  });

  // Todo, sin excepción: no hay nada del dispositivo anterior que sobreviva.
  recursos = crearRecursos(device);
  arrancarBucle(device, contexto, recursos);
  intentos = 0;
}

function vigilarPerdida(canvas: HTMLCanvasElement): void {
  const d = device!;
  d.lost.then(async (info) => {
    console.warn(`[webgpu] dispositivo perdido (${info.reason}): ${info.message}`);

    pararBucle();
    liberarRecursos(recursos);
    recursos = null;
    device = null;

    // Lo has matado tú. Rehacerlo sería un bucle infinito.
    if (info.reason === "destroyed") return;

    if (++intentos > 4) {
      mostrarFallback("No se ha podido restablecer el acceso a la GPU.");
      return;
    }
    await new Promise((r) => setTimeout(r, 300 * 2 ** intentos));
    await inicializar(canvas);
  });
}

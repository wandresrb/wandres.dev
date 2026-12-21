const ESPERA_ANTES = 200;   // no mostrar si termina antes de esto
const MINIMO_VISIBLE = 400; // si se muestra, al menos esto

export async function conEsqueleto(contenedor, promesa) {
  let mostrado = 0;
  contenedor.setAttribute("aria-busy", "true");

  const temporizador = setTimeout(() => {
    contenedor.dataset.cargando = "";
    mostrado = performance.now();
  }, ESPERA_ANTES);

  try {
    const datos = await promesa;
    clearTimeout(temporizador);

    if (mostrado) {
      const restante = MINIMO_VISIBLE - (performance.now() - mostrado);
      if (restante > 0) await new Promise((r) => setTimeout(r, restante));
    }
    return datos;
  } finally {
    clearTimeout(temporizador);
    delete contenedor.dataset.cargando;
    contenedor.removeAttribute("aria-busy");
  }
}

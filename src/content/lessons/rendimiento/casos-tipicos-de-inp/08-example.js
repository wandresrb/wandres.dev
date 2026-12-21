const formulario = document.querySelector('#alta');
const enviar = formulario.querySelector('button[type="submit"]');
let enVuelo = null;

formulario.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (enVuelo) return;                       // proteccion contra doble envio

  // 1. RESPUESTA VISUAL sincrona y minima
  enviar.disabled = true;
  enviar.dataset.estado = 'enviando';
  formulario.setAttribute('aria-busy', 'true');

  // 2. Ceder: el boton deshabilitado ya esta en pantalla
  await ceder();

  // 3. Validar fuera de la interaccion medida
  const errores = validar(formulario);
  if (errores.length) {
    mostrarErrores(errores);
    errores[0].campo.focus();                // el foco al primer error
    enviar.disabled = false;
    delete enviar.dataset.estado;
    formulario.removeAttribute('aria-busy');
    return;
  }

  // 4. Enviar, con cancelacion y sin dejar el boton colgado pase lo que pase
  const control = new AbortController();
  enVuelo = control;
  try {
    const r = await fetch('/api/alta', {
      method: 'POST',
      body: new FormData(formulario),
      signal: control.signal,
      headers: { 'Idempotency-Key': claveIdempotencia(formulario) },
    });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    mostrarExito(await r.json());
  } catch (err) {
    if (err.name !== 'AbortError') mostrarError(err);
    enviar.disabled = false;
  } finally {
    enVuelo = null;
    delete enviar.dataset.estado;
    formulario.removeAttribute('aria-busy');
  }
});

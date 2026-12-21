import * as THREE from 'three';

/**
 * Crea un boton de entrada a XR con estilo propio.
 * @param {THREE.WebGLRenderer} renderer
 * @param {'immersive-vr'|'immersive-ar'} modo
 * @param {XRSessionInit} init
 * @param {HTMLButtonElement} boton elemento ya estilado por ti
 */
export async function conectarBoton(renderer, modo, init, boton) {
  if (!('xr' in navigator)) {
    boton.disabled = true;
    boton.textContent = 'Este navegador no soporta WebXR';
    return;
  }

  let soportado = false;
  try {
    soportado = await navigator.xr.isSessionSupported(modo);
  } catch {
    soportado = false;
  }

  if (!soportado) {
    boton.disabled = true;
    boton.textContent = 'Tu dispositivo no soporta este modo';
    return;
  }

  let sesionActual = null;
  boton.disabled = false;
  boton.textContent = 'Entrar';

  async function alTerminar() {
    sesionActual?.removeEventListener('end', alTerminar);
    sesionActual = null;
    boton.textContent = 'Entrar';
  }

  boton.addEventListener('click', async () => {
    if (sesionActual) {
      sesionActual.end();
      return;
    }
    try {
      const sesion = await navigator.xr.requestSession(modo, init);
      sesion.addEventListener('end', alTerminar);
      if (modo === 'immersive-ar') renderer.xr.setReferenceSpaceType('local');
      await renderer.xr.setSession(sesion);
      sesionActual = sesion;
      boton.textContent = 'Salir';
    } catch (e) {
      boton.disabled = true;
      boton.textContent = 'No se pudo iniciar la sesion';
      console.warn(e);
    }
  });
}

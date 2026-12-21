// MAL: la activacion del gesto se pierde durante el await
boton.addEventListener('click', async () => {
  await cargarModelo();                       // puede tardar segundos
  const s = await navigator.xr.requestSession('immersive-vr');  // falla
});

// BIEN: pide la sesion primero y carga dentro
boton.addEventListener('click', async () => {
  const s = await navigator.xr.requestSession('immersive-vr');
  await renderer.xr.setSession(s);
  cargarModelo();          // ya dentro, con una escena de espera visible
});

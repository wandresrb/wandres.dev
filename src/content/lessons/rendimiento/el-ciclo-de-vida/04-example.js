async function vigilarCicloDeVida() {
  const reg = await navigator.serviceWorker.getRegistration();
  if (!reg) return console.log('No hay registro');

  const describir = (sw, etiqueta) => {
    if (!sw) return;
    console.log(etiqueta, sw.state, sw.scriptURL);
    sw.addEventListener('statechange', () =>
      console.log(etiqueta, '->', sw.state)
    );
  };

  describir(reg.installing, 'installing');
  describir(reg.waiting, 'waiting');
  describir(reg.active, 'active');

  // Salta cuando empieza a instalarse una version nueva.
  reg.addEventListener('updatefound', () => {
    console.log('Version nueva detectada');
    describir(reg.installing, 'nuevo');
  });

  // Salta cuando cambia quien controla esta pagina.
  navigator.serviceWorker.addEventListener('controllerchange', () =>
    console.log('Cambio de controlador', navigator.serviceWorker.controller?.scriptURL)
  );

  console.log('Controlador actual', navigator.serviceWorker.controller?.scriptURL ?? 'ninguno');
}

vigilarCicloDeVida();

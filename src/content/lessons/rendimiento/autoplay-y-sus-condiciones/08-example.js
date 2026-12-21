async function arrancarFondo(video) {
  video.muted = true;          // por si el HTML no lo trae
  video.playsInline = true;
  try {
    await video.play();
    return 'reproduciendo';
  } catch (err) {
    if (err.name === 'NotAllowedError') {
      // Bloqueo por politica. Mostrar controles y dejar la decision al usuario.
      video.controls = true;
      video.setAttribute('aria-hidden', 'false');
      video.removeAttribute('tabindex');
      return 'bloqueado';
    }
    if (err.name === 'NotSupportedError') {
      // Ninguna fuente reproducible. Caer a la imagen estatica.
      video.hidden = true;
      video.previousElementSibling?.removeAttribute('hidden');
      return 'sin-soporte';
    }
    if (err.name === 'AbortError') {
      // play() interrumpido por un pause() o por quitar el src. No es un fallo real.
      return 'abortado';
    }
    throw err;
  }
}

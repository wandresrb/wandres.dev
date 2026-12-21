const oscuro = matchMedia('(prefers-color-scheme: dark)');
oscuro.addEventListener('change', redibujar);

// Escala del framebuffer: multiplica la resolucion recomendada del dispositivo.
// Hay que llamarlo ANTES de entrar en la sesion.
renderer.xr.setFramebufferScaleFactor(0.8);

// Foveacion: 0 = sin foveacion, 1 = maxima.
// Se puede cambiar en cualquier momento, tambien dentro de la sesion.
renderer.xr.setFoveation(1.0);

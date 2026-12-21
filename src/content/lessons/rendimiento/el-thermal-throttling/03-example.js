vigilarDegradacion(({ factor }) => {
  if (factor > 1.6) {
    // El dispositivo va a un 60 % o menos de lo que iba. Aligera.
    document.documentElement.classList.add('modo-ligero');
  } else if (factor < 1.25) {
    document.documentElement.classList.remove('modo-ligero');
  }
});

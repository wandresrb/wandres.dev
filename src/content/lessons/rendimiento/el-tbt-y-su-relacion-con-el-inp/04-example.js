// Bloquea el desplazamiento hasta que el manejador termina
window.addEventListener('scroll', alDesplazar);

// No lo bloquea: el navegador sabe que no vas a cancelar el evento
window.addEventListener('scroll', alDesplazar, { passive: true });

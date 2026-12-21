// Un manejador no pasivo bloquea el scroll del compositor.
window.addEventListener('touchstart', alGesto);                    // mal
window.addEventListener('touchstart', alGesto, { passive: true }); // bien

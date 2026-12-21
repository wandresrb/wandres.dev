function programarFondo(fn) {
if (document.visibilityState === 'hidden') return;   // no empieces lo que no vas a terminar
return programar(fn, { priority: 'background' });
}

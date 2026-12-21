function esFalloDeFragmento(e) {
const m = String(e?.message ?? '');
return /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed/i.test(m);
}

window.addEventListener('unhandledrejection', (e) => {
if (!esFalloDeFragmento(e.reason)) return;
e.preventDefault();
mostrarAviso({
    texto: 'Hay una versión nueva de la aplicación disponible.',
    accion: 'Recargar',
    alPulsar: () => location.reload(),
});
});

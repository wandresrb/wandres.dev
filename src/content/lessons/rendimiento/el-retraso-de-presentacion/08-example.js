const reducido = matchMedia('(prefers-reduced-motion: reduce)');

function actualizarVista(cambiar) {
if (reducido.matches || !document.startViewTransition) {
    cambiar();
    return;
}
document.startViewTransition(cambiar);
}

async function conIndicadorDemorado(promesa, mostrar, ocultar, retardo = 180) {
let visible = false;
const t = setTimeout(() => { visible = true; mostrar(); }, retardo);
try {
    return await promesa;
} finally {
    clearTimeout(t);
    if (visible) ocultar();
}
}

const dialogo = document.querySelector('dialog');
const fondo = document.querySelector('main');

function abrirDialogo() {
  pausar(fondo);
  dialogo.showModal();
}

dialogo.addEventListener('close', () => reanudar(fondo));

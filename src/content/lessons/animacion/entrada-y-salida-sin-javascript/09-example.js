document.querySelector('#abrir').addEventListener('click', () => {
  document.querySelector('dialog').showModal();
});

document.querySelector('#cerrar').addEventListener('click', () => {
  document.querySelector('dialog').close();
});

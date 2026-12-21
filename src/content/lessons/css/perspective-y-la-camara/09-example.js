const escena = document.querySelector('.escena');
escena.addEventListener('pointermove', (e) => {
  const r = escena.getBoundingClientRect();
  escena.style.setProperty('--px', ((e.clientX - r.left) / r.width * 100) + '%');
  escena.style.setProperty('--py', ((e.clientY - r.top) / r.height * 100) + '%');
});

const guardado = localStorage.getItem('tema');
if (guardado) document.documentElement.dataset.tema = guardado;

document.querySelector('#conmutar').addEventListener('click', () => {
  const actual = document.documentElement.dataset.tema === 'oscuro' ? 'claro' : 'oscuro';
  document.documentElement.dataset.tema = actual;
  localStorage.setItem('tema', actual);
});

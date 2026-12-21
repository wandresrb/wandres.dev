document.addEventListener('astro:after-swap', () => {
  const tema = localStorage.getItem('tema');
  if (tema === 'oscuro') {
    document.documentElement.classList.add('oscuro');
  }
});

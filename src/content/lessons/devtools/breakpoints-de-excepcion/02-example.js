try {
  const config = JSON.parse(localStorage.getItem('preferencias'));
  aplicar(config);
} catch (e) {}

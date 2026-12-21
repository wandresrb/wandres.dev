// Fragmento bloqueante en la cabecera: ocurre antes del primer pintado.
const t = localStorage.getItem('tema')
const oscuro = t ? JSON.parse(t) === 'oscuro' : matchMedia('(prefers-color-scheme: dark)').matches
document.documentElement.dataset.tema = oscuro ? 'oscuro' : 'claro'

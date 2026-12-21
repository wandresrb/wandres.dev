// En el head, antes de cualquier render del framework
const guardado = localStorage.getItem('tema')
const sistema = matchMedia('(prefers-color-scheme: dark)').matches
document.documentElement.dataset.tema = guardado ?? (sistema ? 'oscuro' : 'claro')

const rutas = [
  { ruta: '/',            cargar: () => import('./paginas/Inicio.js') },
  { ruta: '/articulo/:id',cargar: () => import('./paginas/Articulo.js') },
  { ruta: '/carrito',     cargar: () => import('./paginas/Carrito.js') },
  { ruta: '/panel',       cargar: () => import('./paginas/Panel.js') },
];

async function navegar(url) {
  const entrada = emparejar(rutas, url);
  document.body.dataset.cargando = 'si';
  try {
    const { default: Pagina } = await entrada.cargar();
    montar(Pagina, entrada.params);
  } finally {
    delete document.body.dataset.cargando;
  }
}

const params = new URLSearchParams(location.search);
const page = Number(params.get('page') ?? '1');
const filtro = params.get('q') ?? '';

// al cambiar el filtro escribimos en la URL, no en un useState paralelo
params.set('q', nuevoFiltro);
params.set('page', '1'); // un filtro nuevo reinicia la paginacion
history.pushState(null, '', `?${params.toString()}`);

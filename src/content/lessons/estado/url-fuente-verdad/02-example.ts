const params = new URLSearchParams(location.search);
const pagina = Number(params.get('page') ?? '1');
const filtro = params.get('q') ?? '';

// al cambiar el filtro, escribes en la URL — no en un useState
params.set('q', nuevoFiltro);
params.set('page', '1'); // resetea la pagina al filtrar
history.pushState(null, '', `?${params.toString()}`);

performance.mark('filtro:inicio');
const resultado = filtrarYOrdenar(items, criterios);
performance.mark('filtro:fin');
performance.measure('Filtrar listado', 'filtro:inicio', 'filtro:fin');

const consulta = senal('');
const filtrados = memo(() => catalogo().filter(p => p.nombre.includes(consulta())));
const agrupados = memo(() => agrupar(filtrados()));
const estadisticas = memo(() => calcularEstadisticas(agrupados()));
// La pestana de estadisticas esta cerrada. Nadie lee estadisticas.

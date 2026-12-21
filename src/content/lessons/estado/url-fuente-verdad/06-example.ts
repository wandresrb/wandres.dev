// estado navegable complejo: serializa a un formato compacto, con cuidado
const filtros = { color: 'azul', tallas: ['m', 'l'] };
params.set('f', encodeURIComponent(JSON.stringify(filtros)));
// al leer: JSON.parse(decodeURIComponent(params.get('f') ?? '{}'))
// si necesitas esto a menudo, es senal de que quiza el estado no es navegable

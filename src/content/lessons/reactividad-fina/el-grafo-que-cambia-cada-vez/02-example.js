const modo = senal('lista');
const elementos = senal([1, 2, 3]);
const detalle = senal({ id: 7 });

const vista = memo(() => modo() === 'lista' ? elementos().length : detalle().id);

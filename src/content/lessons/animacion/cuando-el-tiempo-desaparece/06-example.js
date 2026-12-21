const [anim] = barra.getAnimations();

// Con timeline de tiempo: un numero, en milisegundos.
// Con timeline de progreso: un valor con unidad, hay que leer .value
const t = anim.currentTime;
const porcentaje = typeof t === 'number' ? null : t.value;

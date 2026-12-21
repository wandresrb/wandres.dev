// Generado: una parada por elemento de datos
const alturas = datos.map((d) => `scaleY(${d / maximo})`);
barra.animate({ transform: alturas }, { duration: 1200, easing: 'linear' });

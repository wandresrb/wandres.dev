const estado = reactivo({ nombre: 'Ana', edad: 30 });

const { nombre } = estado;      // dispara get UNA vez, en esta linea
efecto(() => pintar(nombre));   // pinta una cadena, no lee nada reactivo
estado.nombre = 'Eva';           // el efecto no se entera

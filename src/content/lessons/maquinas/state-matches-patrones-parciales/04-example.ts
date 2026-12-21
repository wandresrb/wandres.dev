// Se declaran en la definicion, junto al estado, y son acumulativas.
validando: { tags: ['red', 'bloqueante'] },
sincronizando: { tags: ['red'] },

// La vista pregunta por la propiedad, no por la posicion en el arbol:
s.hasTag('red')          // true en validando Y en sincronizando
s.matches('pago')        // solo cubre una de las dos ramas

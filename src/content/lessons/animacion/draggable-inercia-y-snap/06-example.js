// Funcion: recibe el valor natural, devuelve el ajustado
snap: (valor) => Math.round(valor / 120) * 120

// Array: se elige el mas cercano
snap: [0, -320, -640, -960]

// Objeto por propiedad
snap: { x: [0, -320, -640], y: [0] }

// Puntos con radio, para ajuste en dos ejes a la vez
liveSnap: { points: [{ x: 0, y: 0 }, { x: 200, y: 0 }], radius: 30 }

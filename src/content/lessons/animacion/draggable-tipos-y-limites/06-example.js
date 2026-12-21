// 1) Un elemento: el arrastrable no sale de el
bounds: document.querySelector(".tablero")

// 2) Texto de selector, lo mismo
bounds: "#tablero"

// 3) Un rectangulo en coordenadas del padre
bounds: { top: 100, left: 0, width: 1000, height: 800 }

// 4) Minimos y maximos por eje
bounds: { minX: 10, maxX: 300, minY: 50, maxY: 500 }

// 5) Para type rotation
bounds: { minRotation: 0, maxRotation: 270 }

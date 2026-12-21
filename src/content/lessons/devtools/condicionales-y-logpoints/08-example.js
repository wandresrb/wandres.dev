// Traza de pila cada vez que pasa, sin detener
console.trace('llamada') && false

// Acumular valores para analizarlos despues
(globalThis.__muestras ??= []).push({ id: pedido.id, total }) && false

// Medir cuanto tarda entre dos puntos, poniendo esto en el primero
(globalThis.__t0 = performance.now()) && false

// Y esto en el segundo
(console.log('ms', (performance.now() - globalThis.__t0).toFixed(2))) && false

// Detener solo la primera vez
(globalThis.__yaPare ??= false) ? false : (globalThis.__yaPare = true)

// Detener a partir de la decima vez
(globalThis.__n = (globalThis.__n ?? 0) + 1) > 10

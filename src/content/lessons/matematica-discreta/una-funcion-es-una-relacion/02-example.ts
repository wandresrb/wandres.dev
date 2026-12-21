// No es función de sus argumentos: la entrada real incluye el reloj.
const caduco = (t: number) => Date.now() > t

// Sí lo es: la entrada oculta pasa a estar en la firma.
const caducoEn = (ahora: number, t: number) => ahora > t

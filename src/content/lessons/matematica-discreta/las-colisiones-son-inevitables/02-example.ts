const cubos: string[][] = Array.from({ length: 16 }, () => [])
const meter = (clave: string) => cubos[huella(clave) % 16].push(clave)

// Con 17 claves distintas hay un cubo de longitud 2 o mas.
// Con 100, uno de longitud 7 o mas. Sin excepciones.

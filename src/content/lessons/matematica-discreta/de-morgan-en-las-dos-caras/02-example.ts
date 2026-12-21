const LECTURA = 0b0001
const ESCRITURA = 0b0010
const BORRADO = 0b0100
const TODOS = 0b0111 // el universo: tres bits, ni uno mas

const comp = (m: number) => TODOS & ~m

// De Morgan, ejecutable: las dos expresiones dan 0b0100
comp(LECTURA | ESCRITURA) === (comp(LECTURA) & comp(ESCRITURA))

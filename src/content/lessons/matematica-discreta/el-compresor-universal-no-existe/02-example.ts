import { randomBytes } from 'node:crypto'
import { gzipSync } from 'node:zlib'

const azar = randomBytes(4096)          // sin ninguna regularidad que explotar
gzipSync(azar).length > azar.length     // true: la salida es mayor que la entrada

import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { aMermaid } from './a-mermaid'
import { pago } from '../src/maquinas/pago'

const destino = 'docs/maquinas/pago.mmd'
const nuevo = aMermaid(pago)
const viejo = existsSync(destino) ? readFileSync(destino, 'utf8') : ''

if (process.env.CI && nuevo !== viejo) {
  console.error('docs/maquinas/pago.mmd no coincide con la maquina.')
  console.error('Ejecuta: npm run diagramas')
  process.exit(1)
}

writeFileSync(destino, nuevo)

import { toDirectedGraph } from '@xstate/graph'
import type { AnyStateMachine } from 'xstate'

// Mermaid no admite puntos en los identificadores de estado.
const sano = (s: string) => s.replace(/\./g, '_')

export function aMermaid(maquina: AnyStateMachine): string {
  const raiz = toDirectedGraph(maquina)
  const lineas = new Set<string>()

  const visitar = (nodo: typeof raiz) => {
    for (const arista of nodo.edges) {
      // Los nombres exactos de los campos dependen de la version del paquete:
      // consulta los tipos antes de fijar este mapeo.
      const evento = arista.label?.text || 'automatica'
      lineas.add(`  ${sano(arista.source.id)} --> ${sano(arista.target.id)} : ${evento}`)
    }
    for (const hijo of nodo.children) visitar(hijo)
  }

  visitar(raiz)

  // Orden estable: sin esto, cada generacion produce una diferencia falsa.
  return ['stateDiagram-v2', ...[...lineas].sort()].join('\n')
}

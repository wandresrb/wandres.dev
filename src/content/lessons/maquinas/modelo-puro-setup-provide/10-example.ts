import { getShortestPaths } from '@xstate/graph'

const caminos = getShortestPaths(maquina)   // un camino de eventos hasta cada estado alcanzable
// ejecuta cada camino y afirma que la maquina llega donde el modelo predice

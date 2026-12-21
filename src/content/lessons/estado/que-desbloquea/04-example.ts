// Estado tal como era justo despues del evento numero n
const proyectarHasta = (eventos: readonly Evento[], n: number) =>
  eventos.slice(0, n).reduce(aplicar, inicial)

// Estado tal como era en un instante concreto
const proyectarEn = (eventos: readonly Evento[], momento: string) =>
  eventos.filter((e) => e.en <= momento).reduce(aplicar, inicial)

// Reproducir un incidente: el estado justo antes del evento sospechoso
const antesDelFallo = proyectarHasta(eventos, indiceSospechoso)

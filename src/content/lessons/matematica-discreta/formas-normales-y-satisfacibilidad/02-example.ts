// Insatisfacible: ninguna asignación la hace verdadera.
const nunca = (p: boolean) => p && !p

// Válida: cualquier asignación la hace verdadera.
const siempre = (p: boolean) => p || !p

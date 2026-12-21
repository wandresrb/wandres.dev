// Dos escrituras concurrentes, ningun campo compartido, resultado imposible
const base    = { inicio: "2026-03-10", fin: "2026-03-20" };
const replicaA = { ...base, fin:    "2026-03-12" }; // adelanta el fin
const replicaB = { ...base, inicio: "2026-03-15" }; // adelanta el inicio

const fusionPorCampo = { inicio: replicaB.inicio, fin: replicaA.fin };
// -> { inicio: "2026-03-15", fin: "2026-03-12" }: el fin precede al inicio

// PATCH: corrige un calculo sin tocar la superficie
export function total(xs: number[]): number // arregla un off-by-one interno

// MINOR: anade un parametro opcional, retrocompatible
export function total(xs: number[], opts?: { redondear?: boolean }): number

// MAJOR: el parametro pasa a obligatorio y cambia el tipo de retorno
export function total(xs: number[], modo: Modo): Total

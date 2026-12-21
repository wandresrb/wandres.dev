type Join<T> = (a: T, b: T) => T

const maximo: Join<number> = Math.max
const union = <T>(a: Set<T>, b: Set<T>): Set<T> => new Set([...a, ...b])

type Fn<T> = (x: T) => T
const id = <T>(x: T): T => x
const pipe = <T>(...fs: Fn<T>[]): Fn<T> => fs.reduce((acc, f) => (x) => f(acc(x)), id)

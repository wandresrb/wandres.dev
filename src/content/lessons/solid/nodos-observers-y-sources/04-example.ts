// Un memo es literalmente la union de ambas caras
interface Memo<T> extends SignalState<T>, Computation<T> {}

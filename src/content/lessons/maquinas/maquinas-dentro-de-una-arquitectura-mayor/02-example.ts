// Reductor unidireccional
type Reducer<S, A> = (estado: S, accion: A) => S

// Funcion de transicion de un automata
type Delta<Q, Sigma> = (estado: Q, simbolo: Sigma) => Q

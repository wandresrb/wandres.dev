pub enum Poll<T> {
    Ready(T),  // terminado: aqui esta el valor de tipo T
    Pending,   // todavia no hay resultado
}

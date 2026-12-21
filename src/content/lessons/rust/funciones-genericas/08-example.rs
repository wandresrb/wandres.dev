fn max<T>(a: T, b: T) -> T {
    if a > b { a } else { b }   // ERROR E0369: `>` no está definido para `T`
}

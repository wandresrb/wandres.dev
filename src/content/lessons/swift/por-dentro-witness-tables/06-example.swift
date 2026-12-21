protocol A {}
protocol B {}

// any A       -> 3 + 1 + 1 = 5 palabras  = 40 bytes
// any A & B   -> 3 + 1 + 2 = 6 palabras  = 48 bytes
// any AnyObject & A -> disposicion de clase: 1 referencia + 1 tabla

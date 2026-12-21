func sumar<C: Collection>(_ c: C) -> Int {
    // c.reduce(0, +)   // error: el elemento podria ser cualquier cosa
    c.count
}

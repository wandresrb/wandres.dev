let mut arena = Bump::new();
loop {                          // bucle principal de un juego
    // ... miles de arena.alloc para la fisica y el render de este frame ...
    dibujar(&arena);
    arena.reset();              // libera todo el frame en O(1), sin devolver RAM
}

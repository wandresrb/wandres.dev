flujo.buffer()                                     // capacidad razonable, suspende
flujo.buffer(1)                                    // un solo hueco por delante
flujo.buffer(Channel.UNLIMITED)                    // sin freno, sin garantia
flujo.buffer(64, BufferOverflow.DROP_OLDEST)       // prioriza frescura

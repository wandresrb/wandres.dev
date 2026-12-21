let viejo = UnsafeMutablePointer<String>.allocate(capacity: 2)
viejo.initialize(repeating: "x", count: 2)

let nuevo = UnsafeMutablePointer<String>.allocate(capacity: 4)
nuevo.moveInitialize(from: viejo, count: 2)   // traslada sin retener ni liberar
viejo.deallocate()                            // ya esta deinicializado: NO llamar deinitialize

nuevo.deinitialize(count: 2)
nuevo.deallocate()

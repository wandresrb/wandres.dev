let p = UnsafeMutablePointer<String>.allocate(capacity: 3)  // reservada, sin inicializar
// print(p.pointee)          // indefinido: aqui no hay ningun String, hay basura

p.initialize(repeating: "vacio", count: 3)                  // inicializada
p[1] = "hola"                                               // ahora si, escritura normal

p.deinitialize(count: 3)                                    // libera los buffers de los String
p.deallocate()                                              // devuelve la memoria

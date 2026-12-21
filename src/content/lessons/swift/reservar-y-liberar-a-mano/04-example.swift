let q = UnsafeMutablePointer<String>.allocate(capacity: 1)

q.initialize(to: "primero")   // correcto: la memoria estaba vacia
q.update(to: "segundo")       // correcto: libera "primero" y guarda "segundo"

// q.initialize(to: "tercero") // FUGA: no libera "segundo", lo pisa

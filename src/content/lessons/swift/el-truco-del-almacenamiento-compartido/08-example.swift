var v: [Int] = []
v.reserveCapacity(1_000)     // elimina las reasignaciones por crecimiento
let testigo = v              // pero no la duplicacion por comparticion
v.append(1)                  // sigue duplicando: el buffer tiene dos duenos

// El compilador acepta encantado los argumentos invertidos
func transferir(de origen: String, a destino: String, importe: Double)

// Ahora el intercambio no compila
struct CuentaID: Hashable { let valor: String }
struct Euros { let centimos: Int }

func transferir(de origen: CuentaID, a destino: CuentaID, importe: Euros)

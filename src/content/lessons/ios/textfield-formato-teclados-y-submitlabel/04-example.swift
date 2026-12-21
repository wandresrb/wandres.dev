.number.precision(.fractionLength(2))     // dos decimales siempre
.number.grouping(.never)                  // sin separador de millares
.percent                                  // el 15 por ciento se guarda como 0.15
.currency(code: divisa.rawValue)          // símbolo y decimales segun divisa

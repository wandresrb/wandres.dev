const aceptable = (m: Mensaje) => obligatorios(m.tipo).every((c) => c in m.campos)

aceptable({ tipo: 'ping', campos: {} })   // true: no hay obligatorios que falten

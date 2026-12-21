// Cada operacion es valida por separado y la fusion es invalida
// Invariante: la suma de asignaciones no puede superar el presupuesto

// Replica A, presupuesto 1000, ve 400 asignados
asignar({ partida: "obra", importe: 500 }); // total local 900, valido

// Replica B, presupuesto 1000, ve 400 asignados
asignar({ partida: "licencias", importe: 550 }); // total local 950, valido

// Tras fusionar: 400 + 500 + 550 = 1450 sobre un presupuesto de 1000.
// Ninguna replica escribio sobre lo que escribio la otra.
// No hubo conflicto que detectar: hubo una invariante global que nadie vigilaba.

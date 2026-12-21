// Convergencia perfecta, dominio destruido.
// Dos replicas, saldo inicial 100, ambas offline.
replicaA.aplicar({ tipo: 'retirada', importe: 80 }); // A ve saldo 20, valido
replicaB.aplicar({ tipo: 'retirada', importe: 80 }); // B ve saldo 20, valido

fusionar(replicaA, replicaB); // saldo -60 en ambas: coinciden, y es ilegal

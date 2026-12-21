// ANTIPATRÓN: un canal de notificación con forma de estado
@Shared(.inMemory("debeRefrescar")) var debeRefrescar = false
@Shared(.inMemory("ultimoEventoDeSincronizacion")) var ultimoEvento: Date?

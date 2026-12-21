// mal: la limpieza asincrona no llega a ejecutarse
defer { Task { await sesion.cerrar() } }   // esta Task si funciona; sin ella, no

// dentro de una clausura de terminacion o de un defer en tarea cancelada
Task { await sesion.cerrar() }      // raiz nueva: no hereda la marca

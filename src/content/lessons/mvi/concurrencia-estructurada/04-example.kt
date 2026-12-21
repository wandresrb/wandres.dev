val trabajo: Job = scope.launch { sincronizar() }

trabajo.isActive        // sigue en marcha
trabajo.isCompleted     // termino, con exito o no
trabajo.children        // secuencia de sus hijos vivos
trabajo.invokeOnCompletion { causa -> registro.fin(causa) }
trabajo.join()          // suspende hasta que este subarbol termine del todo

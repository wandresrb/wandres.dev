_contador.update { it + 1 }        // atómico y correcto bajo concurrencia
_contador.value = _contador.value + 1   // carrera clásica: no lo hagas

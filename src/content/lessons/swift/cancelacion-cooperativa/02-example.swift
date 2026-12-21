let t = Task { await trabajoLargo() }
t.cancel()          // marca t y todo su subarbol; retorna de inmediato

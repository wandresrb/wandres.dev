// Habitualmente correcto: se quiere que self viva hasta terminar
Task { await self.refrescar() }

// Correcto solo si el trabajo es realmente descartable
Task { [weak self] in await self?.refrescarSiSigueVivo() }

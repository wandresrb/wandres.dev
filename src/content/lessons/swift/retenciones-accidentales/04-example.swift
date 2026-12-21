// Correcto: efimero, debe mantener vivo al objeto hasta terminar
Task { await self.sincronizar() }

// Correcto: almacenado en self, hay que romper el ciclo
alTerminar = { [weak self] in self?.limpiar() }

// Correcto y mejor: no capturar self en absoluto
alTerminar = { [cola] in cola.vaciar() }

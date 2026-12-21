// El sol ilumina arquitectura estatica: se calcula una vez.
sol.shadow.autoUpdate = false;
sol.shadow.needsUpdate = true;   // se consume en el proximo render

// El foco de la linterna sigue al jugador: se actualiza siempre.
linterna.shadow.autoUpdate = true;

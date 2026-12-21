// pequeño y suficiente
app.emit(eventos::PROYECTO_CAMBIADO, &ProyectoResumen::de(p))?;

// o mínimo, si el resumen es grande y pocos lo necesitan
app.emit(eventos::PROYECTO_CAMBIADO, &p.id)?;

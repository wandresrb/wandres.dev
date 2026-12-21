// En la maquina: cada estado declara sus tags
cargando: { tags: ["ocupado"], /* ... */ },
reintentando: { tags: ["ocupado"], /* ... */ },

// En la vista: una sola pregunta estable frente a cambios internos
{state.hasTag("ocupado") && <Spinner />}

cargarTareas = createEffect(() =>
  this.acciones.pipe(
    ofType(tareasActions.cargar),
    switchMap(() =>
      this.api.traerTareas().pipe(
        map((tareas) => tareasActions.cargaExitosa({ tareas })),
        catchError((error) => of(tareasActions.cargaFallida({ error: error.message }))),
      ),
    ),
  ),
)

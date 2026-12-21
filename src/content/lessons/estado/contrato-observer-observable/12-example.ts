cargar$.pipe(
  finalize(() => ocultarSpinner()),   // corre en complete, error o unsubscribe
).subscribe({ next: pintar, error: mostrarFallo });

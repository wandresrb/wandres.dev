cargarUsuario$ = createEffect(() =>
  this.actions$.pipe(
    ofType(cargarUsuario),
    switchMap(({ id }) =>
      this.api.usuario(id).pipe(
        map((u) => usuarioOk({ usuario: u })),
        catchError((e) => of(usuarioFallo({ error: e }))),
      ),
    ),
  ),
);

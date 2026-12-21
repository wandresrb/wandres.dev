// ANTES: orquestacion manual de estados
const [datos, setDatos] = createSignal();
const [cargando, setCargando] = createSignal(true);
const [error, setError] = createSignal();
createEffect(async () => {
  setCargando(true);
  try { setDatos(await pedir(id())); }
  catch (e) { setError(e); }
  finally { setCargando(false); }
});

// DESPUES: una derivacion que se lee como sincrona
const datos = createAsync(() => pedir(id()));
// carga -> <Suspense> ; error -> <ErrorBoundary> ; valor -> datos()

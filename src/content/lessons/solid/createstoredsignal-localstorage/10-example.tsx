// Componer sobre createStoredSignal: persiste y ademas retrasa la escritura
function createDebouncedStored<T>(clave: string, inicial: T, ms: number) {
  const [valor, setValor] = createStoredSignal<T>(clave, inicial);
  let id: ReturnType<typeof setTimeout>;
  onCleanup(() => clearTimeout(id));
  const setDebounced = (v: T) => {
    clearTimeout(id);
    id = setTimeout(() => setValor(() => v), ms); // solo persiste al reposar
  };
  return [valor, setDebounced] as const;
}

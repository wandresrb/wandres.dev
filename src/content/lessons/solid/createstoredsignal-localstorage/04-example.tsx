const set = ((nuevo: unknown) => {
  const resuelto =
    typeof nuevo === "function"
      ? (nuevo as (prev: T) => T)(valor()) // resuelve el actualizador
      : (nuevo as T);
  localStorage.setItem(clave, serde.stringify(resuelto));
  return setValor(() => resuelto); // envuelve en () => para valores que son funciones
}) as Setter<T>;

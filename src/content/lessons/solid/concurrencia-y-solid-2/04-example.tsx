import { createResource, createSignal, Suspense, useTransition } from "solid-js";

function Typeahead() {
  const [texto, setTexto] = createSignal("");
  const [consulta, setConsulta] = createSignal("");
  const [pending, start] = useTransition();
  const [resultados] = createResource(consulta, buscar);

  const escribir = (v: string) => {
    setTexto(v);                              // urgente: el input no se traba
    start(() => setConsulta(v));              // diferido: la lista espera
  };

  return (
    <>
      <input value={texto()} onInput={(e) => escribir(e.currentTarget.value)} />
      <ul classList={{ atenuado: pending() }}>
        <Suspense><Lista items={resultados()} /></Suspense>
      </ul>
    </>
  );
}

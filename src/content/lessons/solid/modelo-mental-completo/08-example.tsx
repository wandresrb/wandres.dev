// Dos ejes en una misma computacion
function Panel() {                       // <- dueno: el componente Panel
  const [tema, setTema] = createSignal("claro");

  createEffect(() => {                   // nace bajo el dueno Panel (ownership)
    document.body.dataset.tema = tema(); // lee tema: arista de grafo hacia tema
    onCleanup(() => {                    // cleanup atado al dueno Panel
      delete document.body.dataset.tema;
    });
  });
  // al desmontar Panel: dispose baja por ownership y corre el onCleanup,
  // ademas de cortar la arista de grafo hacia tema. Un solo mecanismo.
}

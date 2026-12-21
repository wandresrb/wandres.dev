<Switch fallback={<Vacio />}>
  <Match when={documento()} keyed>
    {(doc) => <Editor documento={doc} />}   {/* nuevo doc, editor limpio */}
  </Match>
  <Match when={cargando()}><Spinner /></Match>
</Switch>

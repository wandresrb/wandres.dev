// el contenido caro no se crea mientras when sea falso
<Show when={abierto()}>
  {() => <PanelPesado datos={datos()} />}
</Show>

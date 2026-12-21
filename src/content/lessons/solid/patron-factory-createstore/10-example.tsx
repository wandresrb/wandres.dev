// Una instancia por subarbol, provista por contexto.
function ProveedorContador(props: { children: any }) {
  const store = createContadorStore();
  onCleanup(store.dispose);                 // muere con el proveedor
  return (
    <ContadorCtx.Provider value={store}>
      {props.children}
    </ContadorCtx.Provider>
  );
}

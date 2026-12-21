// Contexto: proveedor obligatorio, consumo atado al arbol
const TemaCtx = createContext<TemaStore>();

function App() {
  const tema = createTemaStore();
  return (
    <TemaCtx.Provider value={tema}>
      <Pagina />
    </TemaCtx.Provider>
  );
}

function BotonTema() {
  const tema = useContext(TemaCtx);            // solo funciona bajo el proveedor
  if (!tema) throw new Error("BotonTema fuera de TemaCtx.Provider");
  return <button onClick={tema.alternar}>Tema</button>;
}

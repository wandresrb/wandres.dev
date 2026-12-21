const Tema = createContext<"claro" | "oscuro">("claro");

function App() {
  return (
    <Tema.Provider value="oscuro">
      <Portal>
        <Dialogo />
      </Portal>
    </Tema.Provider>
  );
}
// dentro de Dialogo, useContext(Tema) devuelve "oscuro" pese a vivir en el body

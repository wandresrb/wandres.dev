function App() {
  return (
    <TemaContext.Provider value="oscuro">
      <Cabecera />
      <Contenido />
    </TemaContext.Provider>
  );
}

function App() {
  return (
    <SesionProvider>
      <TemaProvider>
        <CarritoProvider>
          <Rutas />
        </CarritoProvider>
      </TemaProvider>
    </SesionProvider>
  );
}

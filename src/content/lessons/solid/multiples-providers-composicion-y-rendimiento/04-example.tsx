const Providers: ParentComponent = (props) => (
  <SesionProvider>
    <TemaProvider>
      <CarritoProvider>{props.children}</CarritoProvider>
    </TemaProvider>
  </SesionProvider>
);

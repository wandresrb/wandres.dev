function Panel() {
  return (
    <>
      {/* dos acordeones, cada uno con su propio estado abierto/cerrado */}
      <AcordeonProvider><Seccion titulo="Envío" /></AcordeonProvider>
      <AcordeonProvider><Seccion titulo="Pago" /></AcordeonProvider>
    </>
  );
}

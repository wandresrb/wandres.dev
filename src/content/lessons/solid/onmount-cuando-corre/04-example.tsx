function Roto() {
  let caja!: HTMLDivElement;
  const ancho = caja.offsetWidth;   // TypeError: caja es undefined aqui
  return <div ref={caja} />;
}

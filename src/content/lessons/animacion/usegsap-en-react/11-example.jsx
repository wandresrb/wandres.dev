export function Panel() {
  const contenedor = useRef(null);
  const { contextSafe } = useGSAP({ scope: contenedor });

  const abrir = contextSafe(() => {
    gsap.to(".contenido", { height: "auto", duration: 0.4 });
  });

  return (
    <div ref={contenedor}>
      <button onClick={abrir}>Abrir</button>
      <div className="contenido" />
    </div>
  );
}

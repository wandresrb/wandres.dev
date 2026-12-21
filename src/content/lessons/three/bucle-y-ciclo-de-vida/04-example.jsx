// MAL: el bucle captura el valor de velocidad del primer render
function Escena() {
  const [velocidad, setVelocidad] = useState(1);
  const contenedor = useRef(null);

  useEffect(() => {
    const api = crearEscena(contenedor.current);
    api.setBucle(() => {
      malla.rotation.y += 0.016 * velocidad; // siempre 1
    });
    return () => api.destruir();
  }, []); // sin velocidad en dependencias

  return <div ref={contenedor} />;
}

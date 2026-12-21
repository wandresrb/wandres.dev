function Escena() {
  const [velocidad, setVelocidad] = useState(1);
  const contenedor = useRef(null);
  const control = useRef({ velocidad: 1 });

  // Sincroniza el estado reactivo con la referencia que lee el bucle
  useEffect(() => {
    control.current.velocidad = velocidad;
  }, [velocidad]);

  useEffect(() => {
    const api = crearEscena(contenedor.current, control.current);
    return () => api.destruir();
  }, []);

  return (
    <>
      <div ref={contenedor} />
      <input
        type="range" min="0" max="5" step="0.1"
        value={velocidad}
        onChange={(e) => setVelocidad(Number(e.target.value))}
      />
    </>
  );
}

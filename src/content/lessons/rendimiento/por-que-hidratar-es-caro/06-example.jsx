// 1. Renderizar lo estable y ajustar despues del montaje.
function Hora({ iso }) {
  const [local, setLocal] = useState(null);
  useEffect(() => setLocal(new Date(iso).toLocaleTimeString()), [iso]);
  // El servidor y el primer render del cliente coinciden: ambos usan iso.
  return <time dateTime={iso}>{local ?? iso}</time>;
}

// 2. Identificadores estables generados por el framework, no aleatorios.
function Campo({ etiqueta }) {
  const id = useId();                 // igual en servidor y en cliente
  return (
    <>
      <label htmlFor={id}>{etiqueta}</label>
      <input id={id} />
    </>
  );
}

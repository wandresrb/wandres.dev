// Antipatron: estado derivado guardado y sincronizado con un efecto
function Perfil({ nombre, apellido }) {
  const [completo, setCompleto] = useState(nombre + " " + apellido);
  useEffect(() => {
    setCompleto(nombre + " " + apellido); // pura ceremonia que puede desincronizar
  }, [nombre, apellido]);
  return <h1>{completo}</h1>;
}

// Derivado: una sola verdad, el resto se calcula al vuelo y nunca envejece
function Perfil({ nombre, apellido }) {
  const completo = nombre + " " + apellido; // funcion pura del estado fuente
  return <h1>{completo}</h1>;
}

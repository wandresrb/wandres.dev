// Antipatron: espejar la prop en estado; se queda pegada al valor inicial
function Campo({ valorInicial }) {
  const [valor, setValor] = useState(valorInicial); // no se actualiza si cambia la prop
  return <input value={valor} onChange={(e) => setValor(e.target.value)} />;
}

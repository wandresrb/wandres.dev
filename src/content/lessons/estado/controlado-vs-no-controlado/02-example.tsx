// Controlado: el valor vive en React y el DOM solo lo refleja
function CampoControlado() {
  const [valor, setValor] = useState("");
  return (
    <input
      value={valor}
      onChange={(e) => setValor(e.target.value)}
    />
  );
}

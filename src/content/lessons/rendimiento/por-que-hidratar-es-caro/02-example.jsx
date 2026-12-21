function BotonBorrar({ id, onBorrado }) {
  const [enviando, setEnviando] = useState(false);
  return (
    <button
      disabled={enviando}
      onClick={async () => {
        setEnviando(true);
        await fetch('/api/items/' + id, { method: 'DELETE' });
        onBorrado(id);
      }}
    >
      Borrar
    </button>
  );
}

// Parece correcto; en realidad es una cache incompleta
function Perfil({ id }: { id: string }) {
  const [data, setData] = useState<Usuario | null>(null);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let vivo = true;
    fetch(`/api/usuario/${id}`)
      .then((r) => r.json())
      .then((u) => vivo && setData(u))
      .catch((e) => vivo && setError(e));
    return () => { vivo = false; };
  }, [id]);
  // Sin frescura, sin revalidacion, sin deduplicacion, sin invalidacion,
  // sin reintentos, y con una carrera si id cambia deprisa.
}

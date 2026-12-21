function Comentarios({ comentarios, enviar }) {
  const [optimistas, agregar] = useOptimistic(
    comentarios,
    (estado, nuevo) => [...estado, { texto: nuevo, pendiente: true }],
  );

  async function accion(formData) {
    const texto = formData.get("texto");
    agregar(texto);              // capa optimista, visible durante la transicion
    await enviar(texto);         // al terminar, React descarta la capa
  }

  return (
    <form action={accion}>
      {optimistas.map((c, i) => (
        <p key={i} style={{ opacity: c.pendiente ? 0.5 : 1 }}>{c.texto}</p>
      ))}
      <input name="texto" />
    </form>
  );
}

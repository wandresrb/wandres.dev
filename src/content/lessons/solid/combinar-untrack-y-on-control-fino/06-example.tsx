function Editor() {
  const [contenido, setContenido] = createSignal("");
  const [usuario] = useUsuario();
  const [prefs] = usePreferencias();

  // dispara: contenido | contexto: usuario, prefs | no guarda al montar
  createEffect(
    on(
      contenido,
      (texto, textoPrevio) => {
        if (texto === textoPrevio) return;
        const autor = usuario().id;        // contexto inerte
        const formato = prefs().formato;   // contexto inerte
        guardarBorrador(texto, autor, formato);
      },
      { defer: true }
    )
  );

  return <textarea onInput={(e) => setContenido(e.currentTarget.value)} />;
}

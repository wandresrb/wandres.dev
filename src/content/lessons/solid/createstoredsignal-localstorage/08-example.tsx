function Ajustes() {
  const [tema, setTema] = createStoredSignal("tema", "oscuro");
  return (
    <button onClick={() => setTema((t) => (t === "oscuro" ? "claro" : "oscuro"))}>
      Tema actual: {tema()}
    </button>
  );
}

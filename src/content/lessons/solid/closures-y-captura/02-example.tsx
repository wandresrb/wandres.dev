function Roto() {
  const [n, setN] = createSignal(0);
  const valor = n(); // captura 0 AHORA, para siempre

  return (
    <button onClick={() => setN(n() + 1)}>
      {valor}
    </button>
  );
}

function Bien() {
  const [n, setN] = createSignal(0);

  return (
    <button onClick={() => setN(n() + 1)}>
      {n()}
    </button>
  );
}

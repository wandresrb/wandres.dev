function Campo(props: { valor: string; onCambio: (v: string) => void }) {
  return (
    <input
      value={props.valor}                       // entra por prop reactiva
      onInput={(e) => props.onCambio(e.currentTarget.value)} // sale por callback
    />
  );
}

// El padre posee el estado; el hijo solo lo refleja y lo propone:
const [texto, setTexto] = createSignal("");
<Campo valor={texto()} onCambio={setTexto} />;

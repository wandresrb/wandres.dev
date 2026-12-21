function Acordeon({ titulo, children }: Props) {
  const [abierto, setAbierto] = useState(false); // nace aqui, muere aqui
  return (
    <section>
      <button onClick={() => setAbierto((v) => !v)}>{titulo}</button>
      {abierto && <div>{children}</div>}
    </section>
  );
}

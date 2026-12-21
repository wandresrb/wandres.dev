function App() {
  const [n, setN] = createSignal(0);
  return <Visor valor={n()} etiqueta="conteo" />;
}

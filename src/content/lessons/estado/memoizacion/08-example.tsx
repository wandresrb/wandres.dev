// Sin memoizar: config es una referencia nueva en cada render
function Panel({ tema }) {
  const config = { tema, densidad: "compacta" }; // identidad nueva siempre
  return <Grafico config={config} />;             // Grafico memoizado se re-renderiza igual
}

// Memoizado: config conserva su identidad mientras tema no cambie
function Panel({ tema }) {
  const config = useMemo(() => ({ tema, densidad: "compacta" }), [tema]);
  return <Grafico config={config} />;             // ahora si se salta el re-render
}

// estado duradero fuera del componente: sobrevive al refresco
const [tema, setTema] = createSignal('oscuro');

function Panel() {
  // las senales locales de aqui se reinician; tema no
  const [abierto, setAbierto] = createSignal(false);
  return vista(tema, abierto);
}

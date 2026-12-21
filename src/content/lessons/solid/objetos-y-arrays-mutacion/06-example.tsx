const [ui, setUi] = createSignal({
  tema: "oscuro",
  editor: { fuente: "mono", tamano: 14 },
});

// Reconstruir cada nivel tocado, o mutas por accidente el objeto compartido
setUi((s) => ({ ...s, editor: { ...s.editor, tamano: 16 } }));

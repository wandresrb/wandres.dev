createRoot((disposeExterno) => {
  // Esta raiz interna sobreviviria a disposeExterno si no la atamos:
  const disposeInterno = createRoot((d) => {
    createEffect(() => {/* ... */});
    return d;
  });
  onCleanup(disposeInterno); // ahora si: muere junto con la externa
  return disposeExterno;
});

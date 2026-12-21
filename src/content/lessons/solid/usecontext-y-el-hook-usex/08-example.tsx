export function useSesion() {
  const ctx = useContext(SesionContext);
  if (!ctx) {
    throw new Error("useSesion debe usarse dentro de un SesionProvider");
  }
  return ctx; // a partir de aqui, el tipo ya no incluye undefined
}

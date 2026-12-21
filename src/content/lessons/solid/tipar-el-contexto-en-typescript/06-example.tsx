const SesionContext = createContext<SesionValor>(); // SesionValor | undefined

export function useSesion(): SesionValor {
  const ctx = useContext(SesionContext); // SesionValor | undefined
  if (!ctx) {
    throw new Error("useSesion requiere un SesionProvider por encima");
  }
  return ctx; // aqui el tipo ya es SesionValor, sin undefined
}

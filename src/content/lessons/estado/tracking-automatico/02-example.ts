type Efecto = () => void;
let activo: Efecto | null = null;

function efecto(fn: () => void): void {
  const correr: Efecto = () => {
    const previo = activo;   // guardamos el contexto para poder anidar
    activo = correr;         // yo soy ahora el lector en curso
    try {
      fn();                  // cada signal leido aqui me registra
    } finally {
      activo = previo;       // restauramos al terminar
    }
  };
  correr();
}

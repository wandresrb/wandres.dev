// Dos senales que revelan la granularidad sin preguntar a nadie
type Metrica = { rafagas: number[]; deshacerSeguidoDeRehacer: number }

// rafaga larga y frecuente  -> pasos demasiado finos
// mucho deshacer + rehacer  -> pasos demasiado gruesos
const veredicto = (m: Metrica) =>
  m.rafagas.filter((n) => n >= 10).length > m.rafagas.length * 0.1
    ? "demasiado fino"
    : m.deshacerSeguidoDeRehacer > 0.15
      ? "demasiado grueso"
      : "razonable"

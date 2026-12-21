// setA(5): con push-then-pull
// PUSH: a marca b y c como STALE; d, alcanzado por dos caminos, queda PENDING una vez
// PULL: se procesa b -> 10 (cambio) -> marca d de PENDING a STALE
//       se procesa c -> 15 (cambio) -> d ya estaba STALE, sigue STALE
//       se procesa d -> 10 + 15 = 25   <- UNA vez, con b y c ya frescas

import { useAtom, useAtomValue, useSetAtom } from 'jotai'

function Panel() {
  const contador = useAtomValue(contadorAtom)   // lee: re-render si cambia
  const incrementar = useSetAtom(contadorAtom)  // escribe: cero suscripciones
  return <button onClick={() => incrementar((c) => c + 1)}>{contador}</button>
}

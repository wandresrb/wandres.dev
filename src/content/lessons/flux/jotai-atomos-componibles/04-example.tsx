import { useAtom, useAtomValue, useSetAtom } from 'jotai'

function Contador() {
  const [contador, setContador] = useAtom(contadorAtom)
  const doble = useAtomValue(dobleAtom)
  return <button onClick={() => setContador((c) => c + 1)}>{contador} / {doble}</button>
}

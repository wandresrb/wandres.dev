import { useAtomValue } from 'jotai'

function Total() {
  const total = useAtomValue(totalAtom)  // re-render solo si totalAtom cambia
  return <span>{total}</span>
}

import { useHydrateAtoms } from 'jotai/utils'

function Sembrado({ usuario, children }: Props) {
  useHydrateAtoms([[usuarioAtom, usuario]])   // ocurre antes del primer render
  return <>{children}</>
}

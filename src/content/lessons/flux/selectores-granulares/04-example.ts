import { shallowEqual, useSelector } from 'react-redux'
import { useShallow } from 'zustand/react/shallow'

// react-redux: segundo argumento con la funcion de igualdad.
const { nombre, rol } = useSelector(
  (s: RootState) => ({ nombre: s.usuario.nombre, rol: s.usuario.rol }),
  shallowEqual,
)

// Zustand v5: useShallow envuelve al selector, no es un segundo argumento.
const { nombre: n2, rol: r2 } = useSesion(
  useShallow((s) => ({ nombre: s.usuario.nombre, rol: s.usuario.rol })),
)

import { useShallow } from 'zustand/shallow'

// Correcto: comparacion superficial, re-render solo si a o b cambian.
const { a, b } = useAjustes(useShallow((s) => ({ a: s.a, b: s.b })))

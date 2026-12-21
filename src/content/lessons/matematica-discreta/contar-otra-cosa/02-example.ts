type Turno = 'manana' | 'tarde' | 'noche'

const codificar = (asignacion: Turno[]) => asignacion.join('')
const descodificar = (palabra: string) => palabra.match(/.{5}|.{6}/g) as Turno[]

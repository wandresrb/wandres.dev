// Un unico punto donde se decide que se pinta en cada uno de los tres estados.
type Fase = 'desconocido' | 'hidratado' | 'vacio'

function fase(listo: boolean, hay: boolean): Fase {
  if (!listo) return 'desconocido'
  return hay ? 'hidratado' : 'vacio'
}

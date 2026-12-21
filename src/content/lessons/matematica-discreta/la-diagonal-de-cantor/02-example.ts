// La misma maniobra sobre una lista finita: la fila i decide el digito i.
const diagonal = (filas: string[]) =>
  filas.map((fila, i) => (fila[i] === '5' ? '4' : '5')).join('')

diagonal(['141592', '500000', '333333', '100500', '718281']) // '55545'

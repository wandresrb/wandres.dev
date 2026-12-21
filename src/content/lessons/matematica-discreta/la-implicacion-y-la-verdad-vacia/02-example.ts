// Las tres formas coinciden en las cuatro entradas posibles.
const implica  = (p: boolean, q: boolean) => !p || q
const implica2 = (p: boolean, q: boolean) => !(p && !q)

import { createActor, toPromise } from 'xstate'

const actor = createActor(checkout).start()
const resultado = await toPromise(actor)
// resultado es lo que devolvio el output de la raiz
console.log(resultado.referencia)

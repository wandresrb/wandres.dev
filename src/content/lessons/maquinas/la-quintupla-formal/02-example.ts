type Par = { estado: Estado; simbolo: Simbolo }

// Totalizacion por sumidero: lo no declarado es un rechazo irrecuperable.
const conSumidero = (p: Par): Estado => delta[p.estado]?.[p.simbolo] ?? "sumidero"

// Totalizacion por bucle: lo no declarado es un evento que se ignora.
const conBucle = (p: Par): Estado => delta[p.estado]?.[p.simbolo] ?? p.estado

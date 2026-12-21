// Regular: se traduce a union, concatenacion y estrella sin perder nada.
const hexadecimal = /^#?[0-9a-f]{6}$/i

// NO regular: la referencia hacia atras exige recordar el grupo capturado.
const repetido = /^(a+)\1$/

// El peor caso clasico: anidar cuantificadores invita al backtracking catastrofico.
const peligroso = /^(a+)+$/

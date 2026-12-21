// No coopera: la cancelacion se marca y el bucle la ignora
while (quedaTrabajo) { procesarBloque() }

// Coopera: comprueba la marca en cada vuelta y sale con la excepcion adecuada
while (quedaTrabajo) { ensureActive(); procesarBloque() }

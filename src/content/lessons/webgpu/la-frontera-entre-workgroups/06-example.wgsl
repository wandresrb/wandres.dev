// Peligroso: el patron "publicar con una bandera atomica".
datos[i] = calcular();                 // escritura normal
atomicStore(&listo[i], 1u);            // bandera atomica

// Otro workgroup:
if (atomicLoad(&listo[i]) == 1u) {
  let v = datos[i];                    // NO garantizado que vea el valor
}

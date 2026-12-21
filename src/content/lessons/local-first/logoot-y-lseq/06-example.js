// Esbozo del esquema de asignacion, sin la aritmetica exacta de ninguna variante
function generarEntre(izq, der, nivel, sitio, reloj) {
  const base = baseDelNivel(nivel);              // en Logoot fija, en LSEQ creciente
  const a = digitoEn(izq, nivel, 0);
  const b = digitoEn(der, nivel, base);

  if (b - a > 1) {
    const d = elegirDigito(a, b, nivel);         // aqui vive toda la politica
    return [...prefijo(izq, nivel), { d, sitio, reloj }];
  }
  // No cabe nada en este nivel: se desciende y se reintenta con mas espacio
  return generarEntre(izq, der, nivel + 1, sitio, reloj);
}

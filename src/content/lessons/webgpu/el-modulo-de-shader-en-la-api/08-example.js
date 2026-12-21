async function revisarModulo(modulo, fuente, etiqueta) {
  const info = await modulo.getCompilationInfo();
  if (info.messages.length === 0) return true;

  const lineas = fuente.split('\n');
  let hayError = false;

  for (const m of info.messages) {
    if (m.type === 'error') hayError = true;
    const cabecera = `${etiqueta}:${m.lineNum}:${m.linePos} ${m.type}: ${m.message}`;
    const cuerpo = m.lineNum > 0
      ? `\n  ${lineas[m.lineNum - 1]}\n  ${' '.repeat(Math.max(0, m.linePos - 1))}${'^'.repeat(Math.max(1, m.length))}`
      : '';
    (m.type === 'error' ? console.error : console.warn)(cabecera + cuerpo);
  }
  return !hayError;
}

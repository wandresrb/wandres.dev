async function compilar(device, code, label) {
  const modulo = device.createShaderModule({ label, code });
  const info = await modulo.getCompilationInfo();
  for (const m of info.messages) {
    const linea = code.split('\n')[m.lineNum - 1] ?? '';
    console[m.type === 'error' ? 'error' : 'warn'](
      `[${label}] ${m.type} ${m.lineNum}:${m.linePos} ${m.message}\n  ${linea.trim()}`
    );
  }
  if (info.messages.some((m) => m.type === 'error')) {
    throw new Error(`El shader ${label} no compila`);
  }
  return modulo;
}

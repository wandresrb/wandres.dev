async function compilarWGSL(device: GPUDevice, label: string, fuente: string) {
  const modulo = device.createShaderModule({ label, code: fuente });
  const info = await modulo.getCompilationInfo();

  const lineas = fuente.split("\n");
  let hayError = false;

  for (const m of info.messages) {
    if (m.type === "error") hayError = true;

    const cabecera = `[${m.type}] ${label}:${m.lineNum}:${m.linePos} — ${m.message}`;
    if (m.lineNum === 0) {
      console.warn(cabecera);
      continue;
    }

    const linea = lineas[m.lineNum - 1] ?? "";
    const sangria = " ".repeat(Math.max(0, m.linePos - 1));
    const subrayado = "^".repeat(Math.max(1, m.length));
    console.warn(`${cabecera}\n  ${linea}\n  ${sangria}${subrayado}`);
  }

  if (hayError) throw new Error(`el módulo "${label}" no compila`);
  return modulo;
}

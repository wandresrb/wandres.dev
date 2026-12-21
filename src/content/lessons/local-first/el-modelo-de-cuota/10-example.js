try {
  await guardarDocumento(doc);
} catch (error) {
  if (error.name !== "QuotaExceededError") throw error;

  await purgarCachesPrescindibles();            // 1. libera lo regenerable
  try {
    await guardarDocumento(doc);                // 2. reintenta una sola vez
  } catch {
    await ofrecerExportacionDeEmergencia(doc);  // 3. no pierdas el trabajo
  }
}

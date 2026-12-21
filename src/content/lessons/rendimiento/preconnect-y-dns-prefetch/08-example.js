// Si connectStart y connectEnd difieren, hubo establecimiento nuevo:
// la preconexion no sirvio.
performance.getEntriesByType('resource')
  .filter((r) => new URL(r.name).origin !== location.origin)
  .forEach((r) => {
    const reutilizada = r.connectEnd === r.connectStart;
    console.log(
      reutilizada ? 'REUTILIZADA' : 'NUEVA      ',
      Math.round(r.connectEnd - r.connectStart) + 'ms',
      new URL(r.name).origin,
    );
  });

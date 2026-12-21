if (document.wasDiscarded) {
  navigator.sendBeacon('/rum/memoria', JSON.stringify({
    evento: 'descartada',
    ruta: location.pathname,
    memoriaDispositivo: navigator.deviceMemory ?? null,
  }));
}

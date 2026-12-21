function senalesDelDispositivo() {
  const c = navigator.connection || {};
  return {
    hilos: navigator.hardwareConcurrency || null,
    memoriaGB: navigator.deviceMemory || null,     // solo Chromium, tope 8
    red: c.effectiveType || null,                  // solo Chromium
    ahorroDeDatos: c.saveData === true,
    movil: navigator.userAgentData?.mobile ?? /Mobi|Android/i.test(navigator.userAgent),
  };
}

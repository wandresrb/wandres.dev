const MODOS = {
  vr: 'immersive-vr',
  ar: 'immersive-ar',
  inline: 'inline',
};

async function soporta(modo) {
  if (!('xr' in navigator)) return false;
  try {
    return await navigator.xr.isSessionSupported(MODOS[modo]);
  } catch {
    // Algunos navegadores lanzan en contextos no seguros o en iframes
    // sin el permiso xr-spatial-tracking
    return false;
  }
}

const [hayVR, hayAR] = await Promise.all([soporta('vr'), soporta('ar')]);

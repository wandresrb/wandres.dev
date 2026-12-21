const seguro = (fn, porDefecto = null) => { try { return fn(); } catch { return porDefecto; } };
const reglas = [...document.styleSheets].map(h => seguro(() => h.cssRules.length, 0));

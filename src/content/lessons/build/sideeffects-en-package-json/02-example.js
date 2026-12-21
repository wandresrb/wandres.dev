// registro.js — no exporta nada util para ti, pero AL IMPORTARSE actua
window.__miApp = window.__miApp || {}
window.__miApp.plugins = []

// polyfill.js — parchea un prototipo con solo evaluarse
if (!Array.prototype.at) {
  Array.prototype.at = function (i) { /* ... */ }
}

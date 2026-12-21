// PELIGRO: 'DEFECTO' es un valor por defecto compartido entre llamadas.
const DEFECTO = { reintentos: 3, cabeceras: {} as Record<string, string> };
function pedir(url: string, opts = DEFECTO) {
  opts.cabeceras["X-Trace"] = crypto.randomUUID();  // muta el default GLOBAL
  return fetch(url, opts);
}
// Cada llamada corrompe DEFECTO: la referencia escapo desde el primer uso.

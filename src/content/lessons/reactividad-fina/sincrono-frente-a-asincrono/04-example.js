let programado = false;
function planificarVaciado() {
  if (programado) return;
  programado = true;
  queueMicrotask(() => { programado = false; vaciar(Cola); });
}

pagina.set(2);
console.log(nodo.textContent);   // todavia dice lo viejo
await Promise.resolve();          // o el equivalente del motor
console.log(nodo.textContent);   // ahora si

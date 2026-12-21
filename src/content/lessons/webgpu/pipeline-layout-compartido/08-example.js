function envolver(pass) {
  const cuenta = [0, 0, 0, 0];
  const original = pass.setBindGroup.bind(pass);
  pass.setBindGroup = (i, ...resto) => { cuenta[i]++; return original(i, ...resto); };
  return cuenta;
}

const cuenta = envolver(pass);
dibujarEscena(pass, escena);
pass.end();
console.table(cuenta);   // [1, 1, 50, 2000] frente a [1, 2000, 2000, 2000]

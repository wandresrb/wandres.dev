// Sustituir un color por otro: solo hacen falta dos valores empaquetados
const buscar = empaquetar(255, 0, 0, 255);
const poner  = empaquetar(0, 200, 100, 255);
for (let i = 0; i < p32.length; i++) if (p32[i] === buscar) p32[i] = poner;

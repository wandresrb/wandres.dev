// Demostracion de la divergencia. omega0 = 40 rad/s, sin amortiguamiento.
let s = { x: 1, v: 0 };
for (let i = 0; i < 40; i++) s = pasoExplicito(s, 0, 1600, 0, 1, 0.02);
console.log(s.x.toFixed(3));   // -5590.544 partiendo de 1

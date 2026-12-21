const suave = gsap.parseEase('power3.inOut');

// Ahora es una funcion normal: sirve para interpolar lo que quieras.
console.log(suave(0.25).toFixed(4));  // 0.0313
console.log(suave(0.5).toFixed(4));   // 0.5000, por simetria

// Util para dibujar la curva y verla.
for (let i = 0; i <= 10; i++) {
  const p = i / 10;
  console.log(p.toFixed(1), suave(p).toFixed(3));
}

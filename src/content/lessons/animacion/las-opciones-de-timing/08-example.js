const anim = el.animate(kf, { duration: 400, iterations: 2, delay: 100, endDelay: 250 });
const t = anim.effect.getComputedTiming();
console.log(t.activeDuration); // 800
console.log(t.endTime);        // 1150
console.log(t.progress);       // progreso dentro de la iteracion actual, o null
console.log(t.currentIteration);

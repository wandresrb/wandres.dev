const tl = gsap.timeline();
tl.to('.a', { x: 100, duration: 5 })      // ocupa de 0 a 5
.to('.b', { y: 100, duration: 1 }, 0)   // insertado en 0, ocupa de 0 a 1
.to('.c', { rotation: 90 }, '<');       // <-- apunta al inicio de B, o sea 0

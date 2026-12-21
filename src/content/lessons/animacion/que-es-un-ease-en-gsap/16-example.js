const invertir = (ease) => (p) => 1 - ease(1 - p);
const miIn = invertir(gsap.parseEase('power3.out'));   // equivale a power3.in

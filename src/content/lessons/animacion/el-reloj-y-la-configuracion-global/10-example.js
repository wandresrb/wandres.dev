// Los valores por defecto: si entre dos ticks pasan mas de 500 ms,
// el motor hace como si solo hubieran pasado 33.
gsap.ticker.lagSmoothing(500, 33);

// Desactivarla por completo (rara vez es buena idea).
gsap.ticker.lagSmoothing(0);

// wrap devuelve una funcion; GSAP la llama por objetivo con el indice.
gsap.to('.punto', {
backgroundColor: gsap.utils.wrap(['#f38ba8', '#a6e3a1', '#89b4fa']),
duration: 0.6,
});

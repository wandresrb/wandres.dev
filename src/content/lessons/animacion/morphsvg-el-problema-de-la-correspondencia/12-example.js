// 1) Ejecuta esto una vez y mira la consola
gsap.to("#cerebro", { duration: 1, morphSVG: { shape: "#letras", precompile: "log" } });

// 2) Copia el array que ha salido y pégalo aqui
gsap.to("#cerebro", {
  duration: 1,
  morphSVG: {
    shape: "#letras",
    precompile: ["M0,0 C100,200 120,500 300,145 34,245 560,46", "M0,0 C200,300 100,400 230,400 100,456 400,300"],
  },
});

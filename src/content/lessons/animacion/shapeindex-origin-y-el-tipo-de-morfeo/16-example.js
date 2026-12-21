// Redibujar con 80 anclas equiespaciadas
gsap.to("#a", { duration: 1, morphSVG: { shape: "#b", smooth: 80 } });

// Elegir la cantidad automaticamente segun el area
gsap.to("#a", { duration: 1, morphSVG: { shape: "#b", smooth: "auto" } });

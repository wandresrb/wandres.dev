// 1) Descubrir el valor que elige el modo automatico
gsap.to("#a", { duration: 1, morphSVG: { shape: "#b", shapeIndex: "log" } });

// 2) Fijarlo. Con varios subcontornos sale un array: shapeIndex: [5, 1, -8]
gsap.to("#a", { duration: 1, morphSVG: { shape: "#b", shapeIndex: [3] } });

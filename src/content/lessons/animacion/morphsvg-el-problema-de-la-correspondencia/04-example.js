// 1) Texto de selector: coge la "d" del elemento correspondiente
gsap.to("#diamante", { morphSVG: "#rayo" });

// 2) Una referencia directa al elemento
const destino = document.getElementById("rayo");
gsap.to("#diamante", { morphSVG: destino });

// 3) Datos de path crudos
gsap.to("#diamante", { morphSVG: "M47.1,0.8 73.3,0.8 61.9,37.2 77.1,37.2 30.7,99.4 45.8,51.9 29,51.9z" });

// 4) Puntos, para polygon y polyline
gsap.to("#poligono", { morphSVG: "240,220 240,70 70,70 70,220" });

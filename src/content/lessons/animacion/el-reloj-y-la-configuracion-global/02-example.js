// Pausar absolutamente todo lo que GSAP esta animando.
gsap.globalTimeline.pause();

// Camara lenta global: util para depurar una coreografia.
gsap.globalTimeline.timeScale(0.2);

// Volver a la normalidad.
gsap.globalTimeline.timeScale(1).play();

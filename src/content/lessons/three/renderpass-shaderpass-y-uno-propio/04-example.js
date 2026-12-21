const fondo = new RenderPass( escenaFondo, camara );

const primerPlano = new RenderPass( escenaPrimerPlano, camara );
primerPlano.clear = false;        // no borres lo que ya hay
primerPlano.clearDepth = true;    // pero si la profundidad, para que no se ocluya

composer.addPass( fondo );
composer.addPass( primerPlano );

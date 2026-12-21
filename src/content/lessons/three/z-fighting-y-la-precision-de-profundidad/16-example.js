renderer.autoClear = false;
renderer.clear();

camaraLejana.near = 100;  camaraLejana.far = 100000;
camaraLejana.updateProjectionMatrix();
renderer.render( escenaLejana, camaraLejana );

renderer.clearDepth();                 // el buffer de profundidad empieza de cero

camaraCercana.near = 0.1;  camaraCercana.far = 200;
camaraCercana.updateProjectionMatrix();
renderer.render( escenaCercana, camaraCercana );

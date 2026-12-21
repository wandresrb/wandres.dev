// Solo valido si el canvas ocupa exactamente la ventana y esta en 0,0.
puntero.x = ( evento.clientX / window.innerWidth ) * 2 - 1;
puntero.y = - ( evento.clientY / window.innerHeight ) * 2 + 1;

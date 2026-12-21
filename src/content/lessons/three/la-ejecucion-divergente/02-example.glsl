// Coste: siempre el de las dos ramas si el grupo diverge
if ( vUv.x < 0.5 ) {
  color = calculoBarato( vUv );        //  10 instrucciones
} else {
  color = calculoRuinoso( vUv );       // 400 instrucciones
}
// En el borde vertical del cuadrado, cada grupo paga 410.

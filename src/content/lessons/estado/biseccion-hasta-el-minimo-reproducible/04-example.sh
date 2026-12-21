# Bisecar el tiempo con un guion que responda por ti: cero intervencion manual.
git bisect start
git bisect bad HEAD
git bisect good v2.4.0
git bisect run npm test -- --testNamePattern="total del carrito"

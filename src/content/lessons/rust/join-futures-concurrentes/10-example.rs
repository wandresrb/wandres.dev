// join! solapa ESPERAS, no calculos. Si precio y stock fueran
// cargas de CPU, join! NO usaria dos nucleos: los intercalaria
// en el mismo hilo, y el total volveria a ser la suma.
let (p, s) = tokio::join!(precio(sku), stock(sku));

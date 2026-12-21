const y = escalaLineal({ dominio: [0, 250], rango: [300, 0] });
y(125);          // 150
y(0);            // 300
y(250);          // 0
y.invert(150);   // 125

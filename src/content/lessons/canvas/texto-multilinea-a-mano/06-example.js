const familia = '\u{1F468}‍\u{1F469}‍\u{1F467}';
familia.length;                                   // 11 unidades de codigo
[...familia].length;                              // 5 puntos de codigo
[...porGrafemas.segment(familia)].length;         // 1 grafema

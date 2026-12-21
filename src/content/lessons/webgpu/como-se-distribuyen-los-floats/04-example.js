const a = Math.fround(1234567.0);   // 1234567       entero, exacto en f32
const b = Math.fround(1234566.9);   // 1234566.875   redondeado al multiplo de 0,125

a - b;                              // 0.125, cuando lo esperado era 0.1
Math.abs((a - b - 0.1) / 0.1);      // 0.25 -> un 25 % de error

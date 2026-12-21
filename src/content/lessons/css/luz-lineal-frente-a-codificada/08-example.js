const aLineal = v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;

function luminancia([r, g, b]) {
const [R, G, B] = [r, g, b].map(c => aLineal(c / 255));
return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

luminancia([128, 128, 128]);   // 0.2159
luminancia([0, 0, 255]);       // 0.0722

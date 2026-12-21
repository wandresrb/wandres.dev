async function admite(tipo, datos) {
try {
    const blob = await fetch(`data:${tipo};base64,${datos}`).then((r) => r.blob());
    await createImageBitmap(blob);
    return true;
} catch {
    return false;
}
}

// Un AVIF de un pixel rojo, 315 bytes, el minimo valido.
const AVIF_1X1 =
'AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADrbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAcGlj' +
'dAAAAAAAAAAAAAAAAAAAAAAOcGl0bQAAAAAAAQAAAB5pbG9jAAAAAEQAAAEAAQAAAAEAAAETAAAAKAAAAChp' +
'aW5mAAAAAAABAAAAGmluZmUCAAAAAAEAAGF2MDFDb2xvcgAAAABqaXBycAAAAEtpcGNvAAAAFGlzcGUAAAAA' +
'AAAAAQAAAAEAAAAQcGl4aQAAAAADCAgIAAAADGF2MUOBAAwAAAAAE2NvbHJuY2x4AAEADQAGgAAAABdpcG1h' +
'AAAAAAAAAAEAAQQBAoMEAAAAMG1kYXQSAAoIGAAGiAhoNCAyGhTHh4ZlAgggnkAAAJBLsrmsZEBiFja8FSJv';

console.log('AVIF:', await admite('image/avif', AVIF_1X1));

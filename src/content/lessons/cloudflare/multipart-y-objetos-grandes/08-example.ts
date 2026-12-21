const TAM = 8 * 1024 * 1024;   // 8 MiB por parte, por encima del minimo de 5
const partes: R2UploadedPart[] = [];
let numero = 1;
for (const trozo of trocear(fuente, TAM)) {
  partes.push(await subida.uploadPart(numero++, trozo));
}
await subida.complete(partes);

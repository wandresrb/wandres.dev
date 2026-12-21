/* en el complemento */
static const CodecApi API = {
    .abi = CODEC_ABI, .nombre = "jpeg",
    .abrir = jpeg_abrir, .decodificar = jpeg_decodificar, .cerrar = jpeg_cerrar,
};
__attribute__((visibility("default")))
const CodecApi *codec_entrada(void) { return &API; }

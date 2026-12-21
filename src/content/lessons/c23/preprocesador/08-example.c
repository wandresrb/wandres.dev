// antes: un script convertía logo.png en un array de C
// C23: directo
const unsigned char logo[] = {
    #embed "logo.png"
};
const size_t logo_size = sizeof logo;

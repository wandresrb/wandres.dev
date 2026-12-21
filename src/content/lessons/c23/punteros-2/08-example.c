// una función que promete NO modificar lo que recibe:
size_t longitud(const char *s) {   // el const dice "solo leo s"
    size_t n = 0;
    while (s[n]) n++;
    return n;
}

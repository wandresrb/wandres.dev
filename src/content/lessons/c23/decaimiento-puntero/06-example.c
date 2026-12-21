/* Promesa: arr apunta a AL MENOS 4 enteros validos */
int suma4(int arr[static 4]) {
    return arr[0] + arr[1] + arr[2] + arr[3];
}

int par[2] = {1, 2};
suma4(par);   /* diagnostico en compiladores modernos */

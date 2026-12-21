void procesar(int arr[]) {          // ¡mentira! esto es int *arr
    int n = sizeof(arr);            // NO es el tamaño del array
                                    //    es sizeof(int*) = 8, ¡el del puntero!
}

int datos[100];
procesar(datos);                    // datos decae a int*: se pierde el "100"

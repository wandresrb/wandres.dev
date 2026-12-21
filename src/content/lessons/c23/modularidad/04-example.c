// mates.h — la interfaz pública
#pragma once
int  sumar(int a, int b);        // declaración
extern int contador_global;       // variable compartida (declarada)

// mates.c — la implementación
#include "mates.h"
int contador_global = 0;          // definición (una sola)
int sumar(int a, int b) { return a + b; }

// main.c — el consumidor
#include "mates.h"                 // ve las declaraciones, no la implementación
int main(void) { return sumar(2, 3); }

float interseccion = a * b;                    // A y B
float unionDura = max( a, b );                 // A o B
float unionSuave = a + b - a * b;              // A o B, sin escalon donde se cruzan
float diferencia = a * ( 1.0 - b );            // A pero no B
float exclusiva = abs( a - b );                // A o B pero no ambas
float negacion = 1.0 - a;

printf(entrada);              // VULNERABLE: entrada es la cadena de formato
printf("%s", entrada);        // correcto: entrada es solo un argumento

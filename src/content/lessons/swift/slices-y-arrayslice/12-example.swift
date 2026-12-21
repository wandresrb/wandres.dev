let campos = linea.split(separator: ",")   // [Substring], todas retienen la linea
cache[clave] = campos                       // el documento entero queda vivo
cache[clave] = campos.map(String.init)      // correcto: copias independientes

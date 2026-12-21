// La idea, en tres lineas
float d = texture2D( uSdf, vUv ).r - 0.5;   // 0.5 es el cero del campo codificado
float w = fwidth( d );                       // el ancho de un pixel en unidades de campo
float alfa = smoothstep( -w, w, -d );        // dentro es alfa 1

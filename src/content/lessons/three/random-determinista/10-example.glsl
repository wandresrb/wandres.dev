// Correcto: la celda entera
ivec2 celda = ivec2( floor( p ) );
vec2 r = hashCelda2( celda );

// Incorrecto: truncar hacia cero hace que -0.5 y 0.5 caigan en la misma celda
ivec2 mal = ivec2( p );

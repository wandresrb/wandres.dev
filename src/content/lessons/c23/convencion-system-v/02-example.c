struct Par     { long a; long b; };        // 16 B: INTEGER + INTEGER
struct Punto   { double x; double y; };    // 16 B: SSE + SSE
struct Mixto   { long id; double peso; };  // 16 B: INTEGER + SSE
struct Grande  { long v[4]; };             // 32 B: clase MEMORY

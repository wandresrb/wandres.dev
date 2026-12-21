typedef struct { float x, y; }    Vec2;
typedef struct { float x, y, z; } Vec3;

static inline float vec2_norma(Vec2 v);
static inline float vec3_norma(Vec3 v);

#define norma(v) _Generic((v), Vec2: vec2_norma, Vec3: vec3_norma)((v))

#define MAX_SESIONES   64
#define MAX_MENSAJE   512

static Sesion       sesiones[MAX_SESIONES];
static bool         sesion_activa[MAX_SESIONES];
static unsigned char buzon[MAX_SESIONES][MAX_MENSAJE];

static_assert(sizeof sesiones + sizeof buzon <= 96 * 1024,
              "el presupuesto de RAM del modulo se ha excedido");

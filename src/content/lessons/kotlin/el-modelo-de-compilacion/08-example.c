/* Extracto tipico de la cabecera generada para una biblioteca dinamica */
typedef struct { void* pinned; } motor_KNativePtr;

typedef struct {
  motor_KNativePtr pinned;
} motor_kref_com_ejemplo_Motor;

typedef struct {
  struct {
    struct {
      motor_kref_com_ejemplo_Motor (*Motor)(const char* clave);
      const char* (*procesar)(motor_kref_com_ejemplo_Motor thiz, const char* dato);
    } Motor;
  } com;
  void (*DisposeStablePointer)(motor_KNativePtr ptr);
} motor_ExportedSymbols;

extern motor_ExportedSymbols* motor_symbols(void);

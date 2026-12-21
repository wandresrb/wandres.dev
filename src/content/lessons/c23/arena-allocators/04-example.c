typedef struct { Arena *ar; size_t marca; } Temporal;

Temporal temp_inicio(Arena *ar)  { return (Temporal){ ar, ar->usado }; }
void     temp_fin(Temporal t)    { t.ar->usado = t.marca; }

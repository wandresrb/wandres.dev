#include <linux/rbtree.h>

struct evento {
    u64 timestamp;
    struct rb_node nodo;    // el nodo del árbol, embebido
};
static struct rb_root arbol = RB_ROOT;

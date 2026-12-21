# perfil de desarrollo
CFLAGS_DEV="-std=c23 -Og -g3 -fno-omit-frame-pointer \
            -Wall -Wextra -Wpedantic -Werror \
            -Wconversion -Wshadow -Wvla"

# perfil de publicacion endurecido
CFLAGS_REL="-std=c23 -O2 -g -DNDEBUG \
            -Wall -Wextra \
            -D_FORTIFY_SOURCE=3 -fstack-protector-strong \
            -fno-omit-frame-pointer"

gcc $CFLAGS_DEV prog.c -o prog_dev
gcc $CFLAGS_REL prog.c -o prog_rel

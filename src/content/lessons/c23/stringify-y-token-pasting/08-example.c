#define VERSION  7
#define UNE(a, b)  a ## b

UNE(v, VERSION)     /* produce el identificador vVERSION, no v7 */

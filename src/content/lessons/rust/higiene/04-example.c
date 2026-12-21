#define SWAP(a, b) { int tmp = a; a = b; b = tmp; }

int x = 1, tmp = 2;
SWAP(x, tmp);   // se expande a  { int tmp = x; x = tmp; tmp = tmp; }

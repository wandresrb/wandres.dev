// el compilador asume que ip y fp nunca se solapan
int escalar(int *ip, float *fp) {
    *ip = 1;
    *fp = 2.0f;      // no puede haber tocado el int que acabamos de escribir
    return *ip;      // por tanto, puede devolver 1 sin releer memoria
}

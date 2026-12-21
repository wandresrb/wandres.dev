int main(int argc, char **argv) {
    for (int i = 0; i < argc; i++)
        printf("%d: %s\n", i, argv[i]);

    for (char **p = argv; *p != nullptr; p++)   // sin usar argc
        puts(*p);
}

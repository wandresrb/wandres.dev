abidw --out-file api-v1.abi libutil.so.1.4.2       # captura la ABI actual
abidiff api-v1.abi libutil.so.1.5.0                # compara y clasifica

nm -D --defined-only libutil.so.1.5.0 | sort > simbolos.txt
diff simbolos.esperados simbolos.txt               # la version pobre pero util

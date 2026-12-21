objdump -T ./prog | grep -o 'GLIBC_[0-9.]*' | sort -u | tail -3   # tu requisito minimo real

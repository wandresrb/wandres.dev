gcc -shared -Wl,-soname,libutil.so.1 *.o -o libutil.so.1.4.2

ln -sf libutil.so.1.4.2 libutil.so.1     # lo que busca el cargador
ln -sf libutil.so.1     libutil.so       # lo que usa -lutil

readelf -d libutil.so.1.4.2 | grep SONAME
readelf -d prog | grep NEEDED            # dice libutil.so.1, no libutil.so

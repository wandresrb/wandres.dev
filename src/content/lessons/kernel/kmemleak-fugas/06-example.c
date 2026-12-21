kmemleak_not_leak(ptr);   /* esta vivo aunque no le veas referencias */
kmemleak_ignore(ptr);     /* no lo rastrees en absoluto */
kmemleak_no_scan(ptr);    /* rastréalo, pero no escanees su interior */

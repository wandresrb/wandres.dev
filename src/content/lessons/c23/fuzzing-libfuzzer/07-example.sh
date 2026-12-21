# opciones que gobiernan la campana
./fuzz_parser corpus/ -max_len=4096 -rss_limit_mb=4096 \
              -timeout=5 -jobs=8 -workers=8 -print_final_stats=1

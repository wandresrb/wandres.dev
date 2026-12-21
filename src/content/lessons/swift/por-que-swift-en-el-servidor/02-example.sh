swift build -c release
/usr/bin/time -v ./.build/release/Servidor
ps -o rss=,vsz=,comm= -p $(pgrep Servidor)

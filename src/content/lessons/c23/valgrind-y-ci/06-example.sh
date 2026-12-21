cat >> meson.build <<'EOF'
add_test_setup('valgrind',
  exe_wrapper: [find_program('valgrind'),
                '--leak-check=full',
                '--track-origins=yes',
                '--error-exitcode=1'],
  timeout_multiplier: 20)
EOF

meson setup build-asan -Db_sanitize=address,undefined -Dbuildtype=debugoptimized
meson setup build-tsan -Db_sanitize=thread          -Dbuildtype=debugoptimized
meson setup build-val                                -Dbuildtype=debug

meson test -C build-asan
meson test -C build-tsan
meson test -C build-val --setup=valgrind

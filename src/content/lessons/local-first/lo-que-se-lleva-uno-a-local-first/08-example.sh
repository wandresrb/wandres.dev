git bundle create /tmp/todo.bundle --all
git bundle verify /tmp/todo.bundle
git clone /tmp/todo.bundle copia

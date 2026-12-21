# arbol tipico impuesto por systemd
/sys/fs/cgroup/
├── system.slice/        # demonios del sistema
│   ├── nginx.service/
│   └── postgresql.service/
├── user.slice/          # sesiones de usuario
│   └── user-1000.slice/
└── machine.slice/       # contenedores y maquinas virtuales
    └── docker-abc123.scope/

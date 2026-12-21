struct Ejemplo {
    bool await_ready();                          // ¿ya está listo?
    void await_suspend(std::coroutine_handle<>); // me detuve: ¿ahora qué?
    int  await_resume();                         // el valor de co_await
};

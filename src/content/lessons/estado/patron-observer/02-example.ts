interface Observer<T> {
  update(value: T): void;
}

class Subject<T> {
  #observers = new Set<Observer<T>>();
  #value: T;

  constructor(initial: T) {
    this.#value = initial;
  }

  subscribe(observer: Observer<T>): void {
    this.#observers.add(observer);
    observer.update(this.#value); // entrega el valor actual al entrar
  }

  unsubscribe(observer: Observer<T>): void {
    this.#observers.delete(observer);
  }

  set(value: T): void {
    if (Object.is(value, this.#value)) return; // no notifiques si no cambió
    this.#value = value;
    this.#notify();
  }

  #notify(): void {
    for (const observer of this.#observers) {
      observer.update(this.#value);
    }
  }
}
